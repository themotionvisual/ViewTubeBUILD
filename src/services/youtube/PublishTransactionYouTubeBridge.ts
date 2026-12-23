import type { PublishingPackageProjection } from "../asset-engine/PublishingPackageProjection"
import type { ContentBuildYouTubeBinding } from "../asset-engine/contracts"
import { getContentBuild } from "../asset-engine/ContentBuildRepository"
import { assertContentBuildCapability } from "../asset-engine/ContentBuildCapabilities"
import {
 beginPublishTransaction,
 completePublishStep,
 completePublishTransaction,
 markPublishStepRunning,
 markPublishStepAmbiguous,
 failPublishTransaction,
 getPublishTransaction,
 type ContentBuildPublishTransaction,
 type PublishTransactionStep,
} from "../asset-engine/PublishTransaction"
import {
 addUnifiedPlaylistItem,
 getUnifiedVideo,
 updateUnifiedThumbnail,
 updateUnifiedVideo,
 uploadUnifiedCaptions,
 uploadUnifiedVideo,
 type UploadMetadata,
} from "./youtubeWriteTransport"

const extractVideoId=(value:unknown):string|null=>{
 if(!value||typeof value!=="object")return null
 const record=value as Record<string,unknown>
 if(typeof record.id==="string")return record.id
 if(record.video&&typeof record.video==="object"&&typeof (record.video as Record<string,unknown>).id==="string")return (record.video as Record<string,unknown>).id as string
 return null
}

export const beginYouTubePublishing=(projection:PublishingPackageProjection,identity?:{workflowId?:string|null;operationId?:string|null;actionPacketId?:string|null;recommendationId?:string|null;experimentId?:string|null})=>
 beginPublishTransaction(projection,"video-publisher",identity)

const assertProviderDispatchAllowed = (transaction: ContentBuildPublishTransaction) => {
 const build = getContentBuild(transaction.contentBuildId)
 if (!build) throw new Error("Provider dispatch requires an existing canonical ContentBuild.")
 assertContentBuildCapability(build, "publish")
 const blockers = build.workflow?.blockerIds || []
 if (blockers.length) {
  throw new Error(`ContentBuild has blockers preventing provider dispatch: ${blockers.join(", ")}`)
 }
}

/**
 * Crash-safe upload boundary. If a prior attempt already persisted a YouTube ID,
 * the remote upload is never repeated.
 */
export const uploadPublishTransactionVideo=async(input:{
 transactionId:string
 file:Blob
 metadata:UploadMetadata
 onProgress?:(progress:number)=>void
}):Promise<ContentBuildPublishTransaction>=>{
 const transaction=getPublishTransaction(input.transactionId)
 if(!transaction)throw new Error("Unknown publish transaction: "+input.transactionId)
 if(transaction.youtubeVideoId)return transaction
 if(transaction.steps["upload-video"]?.status==="running"||transaction.steps["upload-video"]?.status==="ambiguous") throw new Error("Upload dispatch has an ambiguous remote result; reconcile YouTube manually before retry to prevent a duplicate upload.")
 if(transaction.steps["upload-video"]?.status==="completed") {
  throw new Error("Upload step completed without a persisted YouTube video ID; manual recovery is required before retry.")
 }
 assertProviderDispatchAllowed(transaction)
 markPublishStepRunning({transactionId:transaction.id,step:"upload-video"})
 try{
  const uploaded=await uploadUnifiedVideo(input.file,input.metadata,input.onProgress)
  const videoId=extractVideoId(uploaded)
  if(!videoId)throw new Error("YouTube upload completed without returning a video ID.")
  const uploadedTransaction=completePublishStep({transactionId:transaction.id,step:"upload-video",youtubeVideoId:videoId,receipt:{remoteVideoId:videoId},youtubeBinding:{status:"uploaded",uploadCompletedAt:new Date().toISOString()},toolId:"video-publisher"})
  return completePublishStep({transactionId:uploadedTransaction.id,step:"bind-youtube",youtubeVideoId:videoId,receipt:{boundImmediatelyAfterUpload:true},youtubeBinding:{status:"uploaded"},toolId:"video-publisher"})
 }catch(error){
  markPublishStepAmbiguous({transactionId:transaction.id,step:"upload-video",error})
  throw error
 }
}

export const runPublishTransactionStep=async<T>(input:{
 transactionId:string
 step:Exclude<PublishTransactionStep,"upload-video"|"verify-remote-state">
 execute:(transaction:ContentBuildPublishTransaction)=>Promise<T>
 receipt?:(result:T)=>Record<string,unknown>
 youtubeBinding?:(result:T,transaction:ContentBuildPublishTransaction)=>Partial<Omit<ContentBuildYouTubeBinding,"videoId"|"canonicalUrl"|"status">>&{status?:ContentBuildYouTubeBinding["status"]}
})=>{
 const transaction=getPublishTransaction(input.transactionId)
 if(!transaction)throw new Error("Unknown publish transaction: "+input.transactionId)
 if(transaction.steps[input.step]?.status==="completed")return transaction
 if(transaction.steps[input.step]?.status==="running"||transaction.steps[input.step]?.status==="ambiguous")throw new Error("Publish step has an ambiguous remote result; reconcile provider state before retry.")
 assertProviderDispatchAllowed(transaction)
 markPublishStepRunning({transactionId:transaction.id,step:input.step})
 try{
  const result=await input.execute(transaction)
  return completePublishStep({transactionId:transaction.id,step:input.step,receipt:input.receipt?.(result),youtubeBinding:input.youtubeBinding?.(result,transaction),toolId:"video-publisher"})
 }catch(error){
  markPublishStepAmbiguous({transactionId:transaction.id,step:input.step,error})
  throw error
 }
}

export const verifyPublishTransactionRemoteState=async(transactionId:string)=>{
 const transaction=getPublishTransaction(transactionId)
 if(!transaction)throw new Error("Unknown publish transaction: "+transactionId)
 if(transaction.steps["verify-remote-state"]?.status==="completed")return transaction
 if(transaction.steps["verify-remote-state"]?.status==="running")throw new Error("Remote verification has an ambiguous result; reconcile provider state before retry.")
 if(!transaction.youtubeVideoId)throw new Error("Cannot verify remote state before a YouTube video ID is bound.")
 assertProviderDispatchAllowed(transaction)
 try{
  markPublishStepRunning({transactionId,step:"verify-remote-state"})
  const remote=await getUnifiedVideo(transaction.youtubeVideoId)
  return completePublishStep({transactionId,step:"verify-remote-state",youtubeVideoId:transaction.youtubeVideoId,receipt:{verified:true,remote},youtubeBinding:{lastVerifiedAt:new Date().toISOString()},toolId:"video-publisher"})
 }catch(error){
  failPublishTransaction(transactionId,"verify-remote-state",error,"video-publisher")
  throw error
 }
}


const requireRemoteVideoId=(transaction:ContentBuildPublishTransaction)=>{
 if(!transaction.youtubeVideoId)throw new Error("Publish transaction has no bound YouTube video ID.")
 return transaction.youtubeVideoId
}

export const applyPublishMetadata=(transactionId:string,details:Record<string,unknown>)=>
 runPublishTransactionStep({
  transactionId,step:"apply-metadata",
  execute:transaction=>updateUnifiedVideo(requireRemoteVideoId(transaction),details),
  receipt:()=>({applied:true}),
 })

export const applyPublishThumbnail=(transactionId:string,file:File)=>
 runPublishTransactionStep({
  transactionId,step:"apply-thumbnail",
  execute:transaction=>updateUnifiedThumbnail(requireRemoteVideoId(transaction),file),
  receipt:()=>({applied:true,size:file.size,type:file.type}),
 })

export const applyPublishCaptions=(transactionId:string,file:Blob,options:{language?:string;name?:string}={})=>
 runPublishTransactionStep({
  transactionId,step:"apply-captions",
  execute:transaction=>uploadUnifiedCaptions(requireRemoteVideoId(transaction),file,options),
  receipt:()=>({applied:true,size:file.size,language:options.language||"en"}),
 })

export const applyPublishRouting=(transactionId:string,playlistIds:string[])=>
 runPublishTransactionStep({
  transactionId,step:"apply-routing",
  execute:async transaction=>{
   const videoId=requireRemoteVideoId(transaction)
   const receipts=[]
   for(const playlistId of playlistIds)receipts.push(await addUnifiedPlaylistItem(playlistId,videoId))
   return receipts
  },
  receipt:result=>({applied:true,playlistCount:result.length}),
 })

export const applyPublishSchedulePrivacy=(
 transactionId:string,
 details:{privacyStatus:"public"|"private"|"unlisted";publishAt?:string|null;title:string;description?:string;tags?:string[];categoryId?:string},
)=>
 runPublishTransactionStep({
  transactionId,step:"apply-schedule-privacy",
  execute:transaction=>updateUnifiedVideo(requireRemoteVideoId(transaction),details),
  receipt:()=>({applied:true,privacyStatus:details.privacyStatus,publishAt:details.publishAt||null}),
  youtubeBinding:()=>({
   status: details.publishAt ? "scheduled" : details.privacyStatus === "public" ? "published" : details.privacyStatus,
   scheduledAt: details.publishAt || null,
   publishedAt: !details.publishAt && details.privacyStatus === "public" ? new Date().toISOString() : null,
  }),
 })


/**
 * One-click publish-and-track: runs every publish step in canonical order,
 * each of which is individually idempotent, then verifies remote state and
 * completes the transaction. Optional steps are explicitly skipped when the
 * caller supplies nothing for them, so the ledger never shows a dangling
 * pending step after a one-click run.
 */
export const publishAndTrackVideo=async(input:{
 transactionId:string
 file:Blob
 metadata:UploadMetadata
 onProgress?:(progress:number)=>void
 metadataDetails?:Record<string,unknown>
 thumbnailFile?:File|null
 captions?:{file:Blob;language?:string;name?:string}|null
 playlistIds?:string[]
 schedule?:{privacyStatus:"public"|"private"|"unlisted";publishAt?:string|null;title:string;description?:string;tags?:string[];categoryId?:string}|null
}):Promise<ContentBuildPublishTransaction>=>{
 await uploadPublishTransactionVideo({
  transactionId:input.transactionId,
  file:input.file,
  metadata:input.metadata,
  onProgress:input.onProgress,
 })
 if(input.metadataDetails)await applyPublishMetadata(input.transactionId,input.metadataDetails)
 if(input.thumbnailFile)await applyPublishThumbnail(input.transactionId,input.thumbnailFile)
 if(input.captions)await applyPublishCaptions(input.transactionId,input.captions.file,{language:input.captions.language,name:input.captions.name})
 else await skipOptionalPublishStep(input.transactionId,"apply-captions","No captions selected.")
 if(input.playlistIds?.length)await applyPublishRouting(input.transactionId,input.playlistIds)
 else await skipOptionalPublishStep(input.transactionId,"apply-routing","No playlists selected.")
 if(input.schedule)await applyPublishSchedulePrivacy(input.transactionId,input.schedule)
 await verifyPublishTransactionRemoteState(input.transactionId)
 return completePublishTransaction(input.transactionId)
}

export const skipOptionalPublishStep=(
 transactionId:string,
 step:"apply-captions"|"apply-routing",
 reason:string,
)=>runPublishTransactionStep({
 transactionId,
 step,
 execute:async()=>({skipped:true,reason}),
 receipt:result=>result,
})
