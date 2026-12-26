import Link from "next/link";
import { useTranslations } from "next-intl";
import { Escena } from "@/components/escena";
import { Logo } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function NotFound() {
  const t = useTranslations("ErrorPages");
  return (
    <Escena tarde>
      <Card className="w-full">
        <CardHeader>
          <Logo className="mb-3 text-foreground" />
          <CardTitle className="text-2xl"><h1>{t("notFoundTitle")}</h1></CardTitle>
          <CardDescription>{t("notFoundDesc")}</CardDescription>
        </CardHeader>
        <CardContent>
          <Link href="/" className="block">
            <Button className="w-full">{t("goHome")}</Button>
          </Link>
        </CardContent>
      </Card>
    </Escena>
  );
}
