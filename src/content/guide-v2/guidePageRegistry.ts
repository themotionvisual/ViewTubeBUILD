export type GuidePageDepth = "quick" | "learn" | "technical"

export interface GuidePageDefinition {
 id: string
 title: string
 slug: string
 domain: "start" | "analytics" | "create" | "editor" | "publish" | "data" | "reference" | "help"
 featureIds: readonly string[]
 depths: readonly GuidePageDepth[]
 status: "ready" | "content-needed"
 summary: string
}

export const GUIDE_PAGES: readonly GuidePageDefinition[] = Object.freeze([
 { id:"start", title:"Start Here", slug:"start", domain:"start", featureIds:["dashboard","account"], depths:["quick","learn"], summary:"ViewTube turns channel data into better creative decisions. Connect your channel, follow the evidence, and finish with a published video.", status:"ready" },
 { id:"connect", title:"Connect Your Channel", slug:"start/connect", domain:"start", featureIds:["account"], depths:["quick","learn","technical"], summary:"Connect the Google account that manages your channel, then confirm which channel ViewTube should read.", status:"ready" },
 { id:"app-map", title:"ViewTube at a Glance", slug:"start/app-map", domain:"start", featureIds:["dashboard","studio","analytics","editor","vault"], depths:["quick","learn"], summary:"One connected workspace: analyze performance, decide what to make, produce the video, publish it, then learn from the result.", status:"ready" },
 { id:"widgets", title:"Widget Encyclopedia", slug:"reference/widgets", domain:"reference", featureIds:["dashboard"], depths:["quick","learn"], summary:"Each dashboard widget shows one part of your channel at a glance. Learn what it displays, how to read it, and which controls change it.", status:"ready" },
 { id:"analytics", title:"Analytics", slug:"analytics", domain:"analytics", featureIds:["analytics","graphs","intelligence"], depths:["quick","learn","technical"], summary:"Analytics turns synced YouTube data into evidence you can act on. Choose a dataset, set a time window, and compare signals that share a source.", status:"ready" },
 { id:"metrics", title:"Metrics Encyclopedia", slug:"reference/metrics", domain:"reference", featureIds:["analytics"], depths:["quick","learn","technical"], summary:"Every metric has one definition, one source and one way to read it. Check the definition before comparing numbers across surfaces.", status:"ready" },
 { id:"datasets", title:"Dataset Encyclopedia", slug:"reference/datasets", domain:"reference", featureIds:["analytics"], depths:["quick","learn","technical"], summary:"A dataset is one table of synced YouTube data. Learn what each table contains, which metrics it supports, and when to use it.", status:"ready" },
 { id:"create", title:"Create", slug:"create", domain:"create", featureIds:["studio","projects","ai-brain","video-manager","media-analyzer","hook-generator","thumbnail-studio","storyboard-studio"], depths:["quick","learn"], summary:"Move from evidence to a concrete idea. Start with the outcome you want, then choose the tool that produces it.", status:"ready" },
 { id:"editor", title:"ViewTube Editor", slug:"editor", domain:"editor", featureIds:["editor"], depths:["quick","learn","technical"], summary:"The editor turns clips, assets and captions into a finished video on a timeline. Learn the timeline, preview, transport and render flow.", status:"ready" },
 { id:"publish", title:"Publish", slug:"publish", domain:"publish", featureIds:["seo-generator","video-publisher"], depths:["quick","learn"], summary:"Publishing is packaging plus delivery. Prepare the metadata, check the package, then publish or schedule with an explicit approval step.", status:"ready" },
 { id:"data", title:"Data, Sync & Privacy", slug:"data", domain:"data", featureIds:["analytics","data-privacy","account"], depths:["quick","learn","technical"], summary:"You stay in control of your data. Learn what ViewTube syncs, where it is stored, how long it is kept, and how to remove it.", status:"ready" },
 { id:"help", title:"Troubleshooting", slug:"help", domain:"help", featureIds:["account","analytics","editor"], depths:["quick","learn","technical"], summary:"When something looks wrong, isolate the layer before changing settings. Work from connection to data to tool to output.", status:"ready" },
])
