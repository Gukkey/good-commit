import React, { useEffect } from 'react';
import { FAQS } from '../constants/faq';

function answerText(answer) {
  return answer.map((part) => part.text ?? part.code).join('');
}

function getParagraphs(faq) {
  return faq.paragraphs ?? [faq.answer];
}

function renderAnswerPart(part, index) {
  if (part.code) {
    return (
      <code
        key={index}
        className="rounded bg-slate-100 dark:bg-slate-800 px-1 py-0.5 font-mono text-[0.85em] text-slate-800 dark:text-slate-100"
      >
        {part.code}
      </code>
    );
  }

  if (part.href) {
    return (
      <a
        key={index}
        href={part.href}
        target="_blank"
        rel="noreferrer"
        className="text-indigo-600 dark:text-indigo-400 hover:underline"
      >
        {part.text}
      </a>
    );
  }

  return <React.Fragment key={index}>{part.text}</React.Fragment>;
}

export default function FaqSection() {
  useEffect(() => {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FAQS.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: getParagraphs(faq).map(answerText).join('\n\n'),
        },
      })),
    });
    document.head.appendChild(script);
    return () => script.remove();
  }, []);

  return (
    <section
      aria-labelledby="faq-heading"
      className="mx-auto w-full max-w-7xl border-t border-slate-200 dark:border-slate-800 px-4 py-10 sm:px-6 lg:px-8"
    >
      <div className="max-w-3xl">
        <h2 id="faq-heading" className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
          Conventional Commits FAQ
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
          Short answers based on Conventional Commits 1.0.0. Check the specification when a message needs the exact rules.
        </p>

        <div className="mt-8 space-y-8">
          {FAQS.map((faq) => (
            <article key={faq.question}>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">{faq.question}</h3>
              <div className="mt-2 space-y-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
                {getParagraphs(faq).map((paragraph, paragraphIndex) => (
                  <p key={paragraphIndex}>{paragraph.map(renderAnswerPart)}</p>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
