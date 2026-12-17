import { YouTubeWriteError, isUnifiedYouTubeWriteTransportEnabled, uploadUnifiedVideo, type UploadMetadata } from "./youtubeWriteTransport"

/**
 * Task 7 — uploads are server-transport only.
 *
 * This class used to fall back to a direct XHR PUT to googleapis.com carrying
 * a Google access token that the browser held. That
 * bypassed the scope-checked server proxy at /api/account/youtube/uploads and
 * depended on the implicit grant that has now been removed, so the fallback
 * could not work anyway. Rather than delete the entry point and break callers,
 * it now fails with a classifiable error.
 */
export class YouTubeUploadService {
  /**
   * Uploads a video blob through the account server's resumable upload proxy.
   */
  public static async uploadVideo(
    file: Blob,
    metadata: UploadMetadata,
    onProgress?: (progress: number) => void
  ): Promise<any> {
    if (!isUnifiedYouTubeWriteTransportEnabled()) {
      throw new YouTubeWriteError(
        "Uploading requires the account server. Connect your channel, then retry.",
        { code: "YOUTUBE_UPLOAD_REQUIRES_SERVER", status: 503, retryable: false, reconnectRequired: true }
      )
    }

    return uploadUnifiedVideo(file, metadata, onProgress)
  }
}
