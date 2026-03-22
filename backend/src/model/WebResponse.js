export class WebResponse {
  constructor(error, message, data, pagination) {
    this.error = error
    this.message = message
    this.data = data
    if (pagination) {
      this.pagination = pagination
    }
  }
}
