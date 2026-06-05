const api = window.taskAPI ?? {
  read:      () => Promise.resolve([]),
  write:     () => Promise.resolve(),
  togglePin: () => Promise.resolve(false),
  dockRight: () => Promise.resolve(),
  close:     () => {},
  minimize:  () => {},
}

export default api
