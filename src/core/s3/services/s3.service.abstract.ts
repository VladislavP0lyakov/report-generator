export type PutObjectArgs = {
  buffer: Buffer;
  mimetype: string;
  key: string;
  bucket: string;
};

export type S3OperationArgs = Pick<PutObjectArgs, 'key' | 'bucket'>;

export default abstract class S3ServiceAbstract {
  abstract putObject({
    buffer,
    mimetype,
    key,
    bucket,
  }: PutObjectArgs): Promise<void>;

  abstract deleteObject({ key, bucket }: S3OperationArgs): Promise<void>;

  abstract getObject({
    key,
    bucket,
  }: S3OperationArgs): Promise<Uint8Array<ArrayBufferLike> | null>;
}
