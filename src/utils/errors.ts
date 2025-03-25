export class CustomError extends Error {
    constructor(message: string, public statusCode: number) {
        super(message);
        this.name = "CustomError";
    }
}

export class BadRequestError extends CustomError {
    constructor(message: string) {
        super(message, 400);
        this.name = "BadRequestError";
    }
}
