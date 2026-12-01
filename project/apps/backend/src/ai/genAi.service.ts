import { protos, v1 } from '@google-cloud/aiplatform';
import { Injectable, Logger } from '@nestjs/common';
import type { EmbeddedImage } from 'pdf-parse';
import { getImageMimeType } from '../imageManager/imageManager.utils';

@Injectable()
export class GenAiService {
  private readonly logger = new Logger(GenAiService.name);
  private readonly predictionServiceClient: v1.PredictionServiceClient;
  private readonly vertexAiLocation: string;
  private readonly vertexAiEndpoint: string;
  private readonly vertexAiModel = 'gemini-3.8-flash';

  constructor() {
    this.vertexAiLocation =
      process.env.GOOGLE_CLOUD_LOCATION?.trim() || 'us-central1';
    this.vertexAiEndpoint =
      process.env.GOOGLE_GEMINI_ENDPOINT?.trim() ||
      'aiplatform.us.rep.googleapis.com';
    this.predictionServiceClient = new v1.PredictionServiceClient({
      apiEndpoint: this.vertexAiEndpoint,
    });
  }

  async summarizeImage(image: EmbeddedImage): Promise<string> {
    const mimeType = getImageMimeType(image);
    const responseText = await this.generateContent(
      {
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: 'Write a concise, factual summary of the important visible content in this image. Do not infer details that are not visible.',
              },
              {
                inlineData: {
                  mimeType,
                  data: Buffer.from(image.data).toString('base64'),
                },
              },
            ],
          },
        ],
      },
      'image summary',
    );

    const summary = responseText.trim();
    if (!summary) {
      throw new Error('Gemini returned an empty image summary.');
    }

    return summary;
  }

  async generateContent(
    request: Omit<
      protos.google.cloud.aiplatform.v1.IGenerateContentRequest,
      'model'
    >,
    operation: string,
  ): Promise<string> {
    const startedAt = Date.now();
    this.logger.log(
      `Sending ${operation} request to Vertex AI (model=${this.vertexAiModel}, location=${this.vertexAiLocation}, endpoint=${this.vertexAiEndpoint}).`,
    );
    const projectId = await this.predictionServiceClient.getProjectId();
    const [response] = await this.predictionServiceClient.generateContent({
      ...request,
      model: `projects/${projectId}/locations/${this.vertexAiLocation}/publishers/google/models/${this.vertexAiModel}`,
    });

    const responseText =
      response.candidates?.[0]?.content?.parts
        ?.map((part) => part.text ?? '')
        .join('') ?? '';
    this.logger.log(
      `Received ${operation} response from Vertex AI (responseCharacters=${responseText.length}, durationMs=${Date.now() - startedAt}).`,
    );
    return responseText;
  }
}
