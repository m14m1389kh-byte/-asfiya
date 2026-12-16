export type PublishableStatus = "draft"|"published"|"archived";

export function canPublish(status: PublishableStatus) {
  return status === "draft";
}

export function canArchive(status: PublishableStatus) {
  return status !== "archived";
}

export function validatePublishStatus(status: string): status is PublishableStatus {
  return status === "draft" || status === "published" || status === "archived";
}

export function canUpdateCollaborationStatus(status: string) {
  return ["new","reviewing","approved","rejected","archived"].includes(status);
}
