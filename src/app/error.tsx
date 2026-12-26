"use client";

import { useTranslations } from "next-intl";
import { Escena } from "@/components/escena";
import { Logo } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function ErrorPage({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  const t = useTranslations("ErrorPages");
  return (
    <Escena tarde>
      <Card className="w-full">
        <CardHeader>
          <Logo className="mb-3 text-foreground" />
          <CardTitle className="text-2xl"><h1>{t("errorTitle")}</h1></CardTitle>
          <CardDescription>{t("errorDesc")}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button className="w-full" onClick={() => retry()}>{t("retry")}</Button>
        </CardContent>
      </Card>
    </Escena>
  );
}
