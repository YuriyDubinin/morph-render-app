import { X } from "lucide-react";
import { AnimatePresence, LayoutGroup } from "motion/react";
import * as m from "motion/react-m";
import { Suspense, useLayoutEffect, useRef } from "react";
import { BlockItem } from "~/blocks/block-renderer";
// Loaded together with the page: the blocks appear at once, without a pause between them.
import "~/blocks/live";
import { ServiceTile } from "~/components/service-tile";
import { VERTICAL_IDS } from "~/data/verticals";
import { localize, t, useI18n } from "~/i18n/translate";
import { LocalUrlState } from "~/lib/use-url-state";
import { MotionProvider } from "~/motion/motion-provider";
import { appear, moveSpring } from "~/motion/tokens";
import { chipsOf, noteText } from "~/scene/chips";
import { landWords } from "~/scene/effects";
import { EXAMPLES } from "~/scene/examples";
import type { Scene } from "~/scene/scene";
import { setBlockView, useScenes } from "~/scene/store";
import { useSceneCommands } from "~/scene/use-scene-commands";
import { YukaBar } from "~/scene/yuka-bar";
import { LocaleButton } from "~/shell/locale-button";
import { Page } from "~/shell/page";

import type { Route } from "./+types/live";

export default function Live({ params }: Route.ComponentProps) {
  useI18n();
  const scene = useScenes((state) => state.scenes.find((item) => item.id === params.sceneId));

  return (
    <MotionProvider hasLayout>
      {scene && scene.blocks.length > 0 ? (
        <SceneView scene={scene} />
      ) : (
        <NothingFound text={scene?.text} />
      )}
    </MotionProvider>
  );
}

function SceneView({ scene: source }: { scene: Scene }) {
  useI18n();
  const { removeCondition } = useSceneCommands();
  const headerRef = useRef<HTMLDivElement>(null);
  // The scene is stored in Russian and follows the language like everything else.
  const scene = localize(source);
  // "Такси → Вокзал" is translated in parts.
  const headline = source.headline.map((part) =>
    part
      .split(" → ")
      .map((it) => t(it))
      .join(" → "),
  );
  const title = headline.join(" + ");
  const chips = chipsOf(source.intent);

  // biome-ignore lint/correctness/useExhaustiveDependencies: the words land once per scene
  useLayoutEffect(() => {
    if (headerRef.current) {
      landWords(headerRef.current);
    }
  }, [scene.id]);

  return (
    <Page
      title={title}
      isTitleInContent
      backTo="/"
      actions={<LocaleButton />}
      toolbar={<YukaBar />}
    >
      <div ref={headerRef} data-scene-part className="flex flex-col gap-3">
        <h1 className="text-3xl leading-tight font-bold tracking-tight text-balance sm:text-5xl">
          {headline.map((part, index) => (
            <span key={part}>
              {index > 0 ? <span className="text-muted"> + </span> : null}
              <span data-fly className="inline-block origin-top-left">
                {part}
              </span>
            </span>
          ))}
        </h1>
        {chips.length > 0 ? (
          <ul aria-label={t("Условия")} className="flex flex-wrap gap-2">
            {chips.map((chip) => (
              <li key={chip.id} data-fly className="origin-top-left">
                <button
                  type="button"
                  onClick={() => void removeCondition(source, chip.part, chip.condition)}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-accent pr-3 pl-4 text-sm font-medium text-on-accent"
                >
                  <span className="sr-only">{t("Убрать условие: ")}</span>
                  {chip.label}
                  <X aria-hidden="true" className="size-4" />
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        {source.notes.map((note) => (
          <p key={JSON.stringify(note)} className="max-w-prose text-muted">
            {noteText(note)}
          </p>
        ))}
      </div>
      <LayoutGroup>
        <AnimatePresence mode="popLayout">
          {scene.blocks.map((block, index) => (
            <m.div
              key={block.id}
              data-scene-part
              layout="position"
              variants={appear}
              initial="hidden"
              animate="shown"
              exit="gone"
              // The title is the first in the wave.
              custom={index + 1}
              transition={{ layout: moveSpring }}
              className="scene-block min-w-0"
            >
              <LocalUrlState
                value={source.view[block.id] ?? ""}
                onChange={(value) => setBlockView(source.id, block.id, value)}
              >
                <Suspense fallback={null}>
                  <BlockItem block={block} />
                </Suspense>
              </LocalUrlState>
            </m.div>
          ))}
        </AnimatePresence>
      </LayoutGroup>
    </Page>
  );
}

/** Nothing was understood, the screen was opened by a direct link, or it is too old. */
function NothingFound({ text }: { text: string | undefined }) {
  useI18n();
  const { send } = useSceneCommands();

  return (
    <Page
      title={text ? t("Ничего не нашлось") : t("Соберите свой экран")}
      isTitleInContent
      backTo="/"
      actions={<LocaleButton />}
      toolbar={<YukaBar />}
    >
      <div data-scene-part className="flex flex-col gap-3">
        <h1 className="text-3xl leading-tight font-bold tracking-tight text-balance sm:text-5xl">
          {text ? t("Ничего не нашлось") : t("Соберите свой экран")}
        </h1>
        <p className="max-w-prose text-muted">
          {text
            ? t("По запросу «{0}» нечего показать. Попробуйте сказать иначе, например:", text)
            : t("Напишите Юке, что нужно, или начните с примера:")}
        </p>
        <ul className="flex flex-wrap gap-2">
          {localize(EXAMPLES).map((example) => (
            <li key={example}>
              <button
                type="button"
                onClick={() => void send(example)}
                className="min-h-11 rounded-full border border-border bg-surface px-4 text-left text-sm font-medium"
              >
                {example}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <ul data-scene-part className="grid grid-cols-5 gap-2 lg:gap-4">
        {VERTICAL_IDS.map((id) => (
          <li key={id}>
            <ServiceTile id={id} size="mini" />
          </li>
        ))}
      </ul>
    </Page>
  );
}
