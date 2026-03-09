import { Tags } from 'src/core/types/types';

export type GenerateArgs = {
  file: Uint8Array<ArrayBufferLike>;
  data: Tags;
};

export default abstract class ReportGeneratorAbstract {
  abstract generate({
    file,
    data,
  }: GenerateArgs): Promise<Uint8Array<ArrayBufferLike>>;
}
