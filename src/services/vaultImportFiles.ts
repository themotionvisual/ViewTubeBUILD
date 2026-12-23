/**
 * Collect File objects from an input or DataTransfer, including directory drops.
 * Uses webkitGetAsEntry when available so creators can drop a whole shoot folder.
 */

const readDirectoryEntries = (reader: FileSystemDirectoryReader): Promise<FileSystemEntry[]> =>
  new Promise((resolve, reject) => {
    const all: FileSystemEntry[] = []
    const readBatch = () => {
      reader.readEntries(
        (batch) => {
          if (!batch.length) {
            resolve(all)
            return
          }
          all.push(...batch)
          readBatch()
        },
        reject,
      )
    }
    readBatch()
  })

const fileFromFileEntry = (entry: FileSystemFileEntry): Promise<File> =>
  new Promise((resolve, reject) => {
    entry.file(resolve, reject)
  })

const collectFromEntry = async (
  entry: FileSystemEntry,
  out: File[],
  onProgress?: (count: number) => void,
): Promise<void> => {
  if (entry.isFile) {
    const file = await fileFromFileEntry(entry as FileSystemFileEntry)
    // Skip macOS junk and empty placeholders often present in shoot folders
    if (file.name === ".DS_Store" || file.name.startsWith(".")) return
    out.push(file)
    onProgress?.(out.length)
    return
  }
  if (entry.isDirectory) {
    const reader = (entry as FileSystemDirectoryEntry).createReader()
    const children = await readDirectoryEntries(reader)
    for (const child of children) {
      await collectFromEntry(child, out, onProgress)
    }
  }
}

/** Flatten a DataTransfer (files + folders) into a File list. */
export const collectFilesFromDataTransfer = async (
  dataTransfer: DataTransfer | null | undefined,
  onProgress?: (count: number) => void,
): Promise<File[]> => {
  if (!dataTransfer) return []
  const items = dataTransfer.items
  if (items && items.length) {
    const out: File[] = []
    const entries: FileSystemEntry[] = []
    for (let i = 0; i < items.length; i += 1) {
      const item = items[i]
      if (item.kind !== "file") continue
      const entry =
        typeof item.webkitGetAsEntry === "function" ? item.webkitGetAsEntry() : null
      if (entry) entries.push(entry)
      else {
        const file = item.getAsFile()
        if (file) {
          out.push(file)
          onProgress?.(out.length)
        }
      }
    }
    if (entries.length) {
      for (const entry of entries) {
        await collectFromEntry(entry, out, onProgress)
      }
      return out
    }
    if (out.length) return out
  }
  return dataTransfer.files ? Array.from(dataTransfer.files) : []
}

export const filesFromFileList = (list: FileList | File[] | null | undefined): File[] => {
  if (!list) return []
  return Array.from(list as FileList | File[])
}
