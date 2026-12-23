import React, { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useBrain } from "../../context/useBrain"
import { packagingImageUrl, packagingPlan, readPackagingComparison, type PackagingOption } from "../../features/projects/projectPackaging"
import { SubToolboxButton, SubToolboxInput } from "../subtoolbox/SubToolboxPrimitives"
import type { Project } from "../../types"

function PhonePreview({ option }: { option: PackagingOption }) {
 const url = packagingImageUrl(option.thumbnailUrl)
 const [failed, setFailed] = useState(false)
 return <div className="mx-auto w-full max-w-[320px] overflow-hidden rounded-xl border-2 border-black bg-white text-black">
  {url && !failed
   ? <img className="aspect-video w-full object-cover" src={url} referrerPolicy="no-referrer" alt="Thumbnail preview" onError={() => setFailed(true)} />
   : <div className="grid aspect-video place-items-center bg-neutral-100 p-3 text-center text-sm">{failed ? "Thumbnail could not load" : "Thumbnail preview"}</div>}
  <p className="line-clamp-2 min-h-14 break-words px-3 py-2 font-bold">{option.title.trim() || "Your video title"}</p>
 </div>
}

export default function ProjectPackagingComparison({ project }: { project: Project }) {
 const { updateProject, setActiveProject } = useBrain()
 const navigate = useNavigate()
 const [comparison, setComparison] = useState(() => readPackagingComparison(project))
 const [requested, setRequested] = useState(false)
 const saved = JSON.stringify(readPackagingComparison(project)) === JSON.stringify(comparison)
 const hasInvalidUrl = [comparison.a, comparison.b].some(option => option.thumbnailUrl.trim() && !packagingImageUrl(option.thumbnailUrl))
 const edit = (slot: "a" | "b", patch: Partial<PackagingOption>) => {
  setRequested(false)
  setComparison(current => ({ ...current, [slot]: { ...current[slot], ...patch } }))
 }
 const save = () => {
  if (saved || hasInvalidUrl) return
  updateProject(project.id, { plan: packagingPlan(project, comparison), updatedAt: Date.now() })
  setRequested(true)
 }
 const concept = project.plan?.concept || project.concept
 return <section aria-labelledby="project-packaging-heading" className="space-y-5 rounded-xl border-2 border-black bg-white p-4 text-black sm:p-6">
  <div>
   <h1 id="project-packaging-heading" className="text-xl font-bold">Compare title and thumbnail options</h1>
   <p>Project: <strong>{project.videoTitle || project.name}</strong></p>
   <p className="text-sm">Does each pair make a clear promise that the video delivers?</p>
   {concept && <p className="break-words text-sm">Video concept: {concept}</p>}
   {project.plan?.audience && typeof project.plan.audience === "string" && <p className="break-words text-sm">Audience: {project.plan.audience}</p>}
   <Link className="text-sm underline" to={\`/script-architect?\${new URLSearchParams({ projectId: project.id })}\`}>Review project script</Link>
  </div>
  <div className="grid gap-4 md:grid-cols-2">
   {(["a", "b"] as const).map(slot => {
    const option = comparison[slot]
    const label = \`Option \${slot.toUpperCase()}\`
    return <fieldset key={slot} className="min-w-0 space-y-3 rounded-xl border border-black p-3">
     <legend className="px-2 font-bold">{label}</legend>
     <label className="block text-sm font-semibold">Video title
      <SubToolboxInput aria-label={\`\${label} title\`} value={option.title} onChange={event => edit(slot, { title: event.target.value })} />
     </label>
     <label className="block text-sm font-semibold">Thumbnail image URL (HTTPS)
      <SubToolboxInput aria-label={\`\${label} thumbnail URL\`} value={option.thumbnailUrl} onChange={event => edit(slot, { thumbnailUrl: event.target.value })} />
     </label>
     <PhonePreview key={option.thumbnailUrl} option={option} />
     <label className="flex items-center gap-2 text-sm">
      <input type="radio" name="preferred-packaging" checked={comparison.preferred === slot} onChange={() => { setRequested(false); setComparison(current => ({ ...current, preferred: slot })) }} /> Prefer {label}
     </label>
    </fieldset>
   })}
  </div>
  <p role="status" className="text-sm">{hasInvalidUrl ? "Enter an HTTPS image URL or leave the field blank." : requested && saved ? "Both options saved to this project. Publishing settings were not changed." : saved ? "This is a phone-width preview, not an exact YouTube preview." : "Unsaved changes. Saving does not change what will be published."}</p>
  <div className="flex flex-wrap gap-2">
   <SubToolboxButton size="compact" onClick={save} disabled={saved || hasInvalidUrl}>Save both options</SubToolboxButton>
   <SubToolboxButton size="compact" tone="neutral" onClick={() => {
    if (!saved && !window.confirm("Leave without saving your packaging options?")) return
    setActiveProject(project.id)
    navigate("/projects#project-builder")
   }}>Back to project</SubToolboxButton>
  </div>
 </section>
}
