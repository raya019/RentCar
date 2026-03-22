export class Pagination {
  constructor(page, per_page, total_page, total_data, has_next) {
    this.page = page
    this.per_page = per_page
    this.total_page = total_page
    this.total_data = total_data
    this.has_next = has_next
  }
}
