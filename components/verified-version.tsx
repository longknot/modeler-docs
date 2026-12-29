import sources from "@/generated/sources.json";

export function VerifiedVersion() {
  return (
    <p className="text-sm text-fd-muted-foreground">
      {`Examples verified with modeler.js ${sources.engineVersion}`}
    </p>
  );
}
