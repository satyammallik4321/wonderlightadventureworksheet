
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";

export function ConfigPanel() {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <Card className="glass-morphism">
          <CardHeader>
            <CardTitle>Website Configuration</CardTitle>
            <CardDescription>
              Customize the look and feel of the portal.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
            <div className="space-y-4">
              <Label>Color Scheme</Label>
              <div className="flex gap-4">
                <div className="flex flex-col items-center gap-2">
                  <div className="h-10 w-10 rounded-full bg-primary border-2 border-ring" />
                  <span className="text-xs text-muted-foreground">Primary</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="h-10 w-10 rounded-full bg-accent" />
                  <span className="text-xs text-muted-foreground">Accent</span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="h-10 w-10 rounded-full bg-background border" />
                  <span className="text-xs text-muted-foreground">Background</span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <Label htmlFor="animation-speed">Animation Speed</Label>
              <Slider defaultValue={[50]} id="animation-speed" />
            </div>

            <div className="flex items-center justify-between rounded-lg border p-4">
              <div className="space-y-0.5">
                <Label className="text-base">Particle Animations</Label>
                <p className="text-sm text-muted-foreground">
                  Enable or disable background particle effects.
                </p>
              </div>
              <Switch defaultChecked />
            </div>
            
            <div className="flex items-center justify-between rounded-lg border p-4">
              <div className="space-y-0.5">
                <Label className="text-base">Glass Morphism</Label>
                <p className="text-sm text-muted-foreground">
                  Enable or disable the glass effect on cards.
                </p>
              </div>
              <Switch defaultChecked />
            </div>

            <div className="flex justify-end gap-2">
                <Button variant="outline">Reset to Default</Button>
                <Button>Save Changes</Button>
            </div>
          </CardContent>
        </Card>
      </div>
      <div className="lg:col-span-1">
         <Card className="glass-morphism h-full">
            <CardHeader>
                <CardTitle>Live Preview</CardTitle>
                <CardDescription>Changes will be reflected here.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="aspect-video w-full bg-secondary/50 rounded-lg flex items-center justify-center">
                    <p className="text-muted-foreground text-sm">Preview Area</p>
                </div>
            </CardContent>
         </Card>
      </div>
    </div>
  );
}
