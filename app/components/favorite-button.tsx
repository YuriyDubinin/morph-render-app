import { Heart } from "lucide-react";
import { IconButton } from "~/components/icon-button";
import { t, useI18n } from "~/i18n/translate";
import { cn } from "~/lib/cn";
import { usePreferences } from "~/stores/preferences";

interface FavoriteButtonProps {
  /** Key like "product:p1". */
  id: string;
  name: string;
  className?: string;
}

export function FavoriteButton({ id, name, className }: FavoriteButtonProps) {
  useI18n();
  const isFavorite = usePreferences((state) => state.favorites.includes(id));
  const toggle = usePreferences((state) => state.toggleFavorite);

  return (
    <IconButton
      label={t("В избранное: {0}", name)}
      aria-pressed={isFavorite}
      icon={<Heart className={cn(isFavorite && "fill-danger text-danger")} />}
      onClick={() => toggle(id)}
      className={className}
    />
  );
}
