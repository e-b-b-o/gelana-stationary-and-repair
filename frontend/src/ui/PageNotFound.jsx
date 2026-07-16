import { Button } from "@/components/ui/button";

function PageNotFound() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center animate-fade-in-up">
      <p className="text-7xl md:text-8xl font-extrabold text-primary/15">404</p>
      <h1 className="mt-4 text-2xl md:text-3xl font-extrabold text-primary">
        Page not found
      </h1>
      <p className="mt-2 text-muted-foreground max-w-md">
        Sorry, the page you are looking for doesn&apos;t exist or has been
        moved.
      </p>
      <div className="mt-8 flex flex-col sm:flex-row gap-3">
        <Button to="/">Back to Home</Button>
        <Button to="/products" variant="outline">
          Browse Products
        </Button>
      </div>
    </div>
  );
}

export default PageNotFound;
