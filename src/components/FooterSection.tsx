import AppLogo from "@/components/AppLogo";

const FooterSection = () => (
  <footer className="border-t border-border py-12">
    <div className="container">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <AppLogo size="sm" textClassName="text-sm" markClassName="h-8 w-8 rounded-xl" />
        <p className="text-xs text-muted-foreground text-center">
          Public health intelligence platform. Signal collection to intelligence generation to outbreak detection to action support.
        </p>
        <p className="text-xs text-muted-foreground">© 2026</p>
      </div>
    </div>
  </footer>
);

export default FooterSection;
