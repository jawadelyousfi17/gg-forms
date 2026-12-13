import "server-only"


export type SubmissionCreatedListener = () => void;

type ListenersByOrganization = {
  [organizationId: string]: SubmissionCreatedListener[];
};

type EventStore = typeof globalThis & {
  submissionCreatedListeners?: ListenersByOrganization;
};

const globalEventStore = globalThis as EventStore;

const submissionCreatedListeners =
  globalEventStore.submissionCreatedListeners ??
  (globalEventStore.submissionCreatedListeners = {});

export function subscribeToSubmissionCreated(
  organizationId: string,
  listener: SubmissionCreatedListener,
) {
  if (!submissionCreatedListeners[organizationId]) {
    submissionCreatedListeners[organizationId] = [];
  }

  submissionCreatedListeners[organizationId].push(listener);

  return () => {
    const listeners = submissionCreatedListeners[organizationId];
    if (!listeners) return;

    submissionCreatedListeners[organizationId] = listeners.filter(
      (currentListener) => currentListener !== listener,
    );

    if (submissionCreatedListeners[organizationId].length === 0) {
      delete submissionCreatedListeners[organizationId];
    }
  };
}

export function publishSubmissionCreated(organizationId: string) {
  const listeners = submissionCreatedListeners[organizationId];
  if (!listeners) return;

  for (const listener of [...listeners]) {
    listener();
  }
}
