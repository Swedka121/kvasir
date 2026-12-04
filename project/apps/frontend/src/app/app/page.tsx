'use client';

import Lightfall from '@org/ui/components/Lightfall';
import { Input } from '@org/ui/components/ui/input';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import z from 'zod';
import { tomQueryKeys, useCreateTomMutation } from '@/network/tomQueries';
import { useRouter } from 'next/navigation';
import { Spinner } from '@org/ui/components/ui/spinner';
import { Button } from '@org/ui/components/ui/button';
import { useQueryClient } from '@tanstack/react-query';
import { useJobProcessing } from '@/components/providers/TomProcessingProvider';

const MAX_PDF_SIZE = 20 * 1024 * 1024;

const pdfUploadSchema = z.object({
  pdf: z
    .file({ error: 'Please select a PDF file.' })
    .mime('application/pdf', { error: 'Only PDF files are allowed.' })
    .max(MAX_PDF_SIZE, { error: 'PDF files must be 20 MB or smaller.' }),
});

export default function Page() {
  const {
    control,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<z.input<typeof pdfUploadSchema>>({
    mode: 'onChange',
    resolver: zodResolver(pdfUploadSchema),
  });
  const router = useRouter();
  const queryClient = useQueryClient();
  const mutation = useCreateTomMutation();
  const { isReady, connectionError } = useJobProcessing();

  return (
    <section className="w-full h-[calc(100vh-2em)] flex justify-center items-center relative">
      <div className="w-[calc(100%+3em)] h-screen absolute -top-4 -left-8 -z-20">
        <Lightfall
          colors={['#120f17', '#2a0f0a', '#9a3412', '#f97316', '#fed7aa']}
          backgroundColor="#fed7aa"
          speed={0.3}
          streakCount={2}
          streakWidth={0.8}
          twinkle={0.3}
          backgroundGlow={0.1}
          headGlow={0.6}
          bloom={0.35}
          intro
          streakLength={1}
          density={0.6}
          glow={1}
          depth={0.5}
          zoom={3}
          mouseStrength={0.4}
          mouseRadius={0.45}
          lens={0.5}
          fade={0}
          lightMode={false}
        />
      </div>
      <div className="flex flex-col items-center p-4 relative">
        <div className="absolute w-[125%] h-[125%] -mt-[15,5%] -ml-[15,5%] -z-10 blur-xl bg-accent/20 rounded-3xl"></div>
        <h2 className="text-5xl font-bold text-center">
          What are we studying next?
        </h2>
        <p className="mt-2">Put your notes or book here to start</p>
        {mutation.isPending ? (
          <div className="mt-10 flex w-full flex-col items-center gap-3">
            <Spinner className="size-8" />
            <p role="status" aria-live="polite">
              Submitting PDF...
            </p>
            {!isReady && connectionError ? (
              <p role="alert" className="text-sm text-destructive">
                {connectionError}
              </p>
            ) : null}
          </div>
        ) : (
          <form
            className="w-2/3 mt-10 flex flex-col gap-2"
            onSubmit={handleSubmit((data) => {
              mutation.mutate(data.pdf, {
                onSuccess: async ({ tomId, jobId }) => {
                  await queryClient.invalidateQueries({
                    queryKey: tomQueryKeys.lists(),
                  });
                  router.replace(
                    `/app/tom?id=${encodeURIComponent(tomId)}&jobId=${encodeURIComponent(jobId)}`,
                  );
                },
              });
            })}
          >
            <div className="flex flex-row gap-2 items-center">
              <Controller
                name="pdf"
                control={control}
                render={({ field }) => (
                  <Input
                    type="file"
                    accept="application/pdf,.pdf"
                    placeholder="Put your pdf here"
                    className="w-full"
                    name={field.name}
                    ref={field.ref}
                    onBlur={field.onBlur}
                    onChange={(event) =>
                      field.onChange(event.currentTarget.files?.[0])
                    }
                    aria-invalid={Boolean(errors.pdf)}
                    aria-describedby={errors.pdf ? 'pdf-error' : undefined}
                  />
                )}
              />

              <Button
                type="submit"
                disabled={!isValid || !isReady || mutation.isPending}
              >
                Upload PDF
              </Button>
            </div>
            {errors.pdf?.message ? (
              <p
                id="pdf-error"
                role="alert"
                className="mt-2 text-sm text-destructive"
              >
                {errors.pdf.message}
              </p>
            ) : null}
            {mutation.error ? (
              <p role="alert" className="mt-2 text-sm text-destructive">
                {mutation.error.message}
              </p>
            ) : null}
            {!isReady ? (
              <p
                role={connectionError ? 'alert' : 'status'}
                className={
                  connectionError ? 'text-sm text-destructive' : 'text-sm'
                }
              >
                {connectionError ??
                  'Connecting to the PDF processing service...'}
              </p>
            ) : null}
          </form>
        )}
      </div>
    </section>
  );
}
