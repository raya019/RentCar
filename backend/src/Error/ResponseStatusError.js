export class ResponseStatusError extends Error {
  constructor(code, message) {
    super(message)
    this.code = code
  }
}
