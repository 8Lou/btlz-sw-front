export class FileImportError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'FileImportError';
    Object.setPrototypeOf(this, FileImportError.prototype);
  }
}
