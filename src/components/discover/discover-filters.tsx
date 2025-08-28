
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Card, CardContent } from "@/components/ui/card";
import { Filter, RotateCcw, Search } from "lucide-react";
import { useEffect } from "react";
import { cn } from "@/lib/utils";


export const discoverFiltersSchema = z.object({
  searchTerm: z.string().optional(),
  domain: z.string().optional(),
  radius: z.number().min(1).max(100).optional().default(10),
});

type DiscoverFiltersValues = z.infer<typeof discoverFiltersSchema>;

interface DiscoverFiltersProps {
  onFilterChange: (filters: DiscoverFiltersValues) => void;
  initialValues?: Partial<DiscoverFiltersValues>;
  showDomainFilter?: boolean;
  showRadiusFilter?: boolean;
}

export function DiscoverFilters({ 
  onFilterChange, 
  initialValues,
  showDomainFilter = true,
  showRadiusFilter = true,
}: DiscoverFiltersProps) {
  const form = useForm<DiscoverFiltersValues>({
    resolver: zodResolver(discoverFiltersSchema),
    defaultValues: {
      searchTerm: initialValues?.searchTerm || "",
      domain: initialValues?.domain || "",
      radius: initialValues?.radius || 10,
    },
  });

  const watchedValues = form.watch();

  useEffect(() => {
    const handler = setTimeout(() => {
      onFilterChange(watchedValues);
    }, 500);

    return () => {
      clearTimeout(handler);
    };
  }, [watchedValues, onFilterChange]);


  const onSubmit = (values: DiscoverFiltersValues) => {
    onFilterChange(values);
  };

  const handleReset = () => {
    const defaultVals = { searchTerm: "", domain: "", radius: 10 };
    form.reset(defaultVals);
    onFilterChange(defaultVals);
  }

  return (
    <Card className="mb-8 shadow-sm">
      <CardContent className="p-4">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="searchTerm"
              render={({ field }) => (
                <FormItem>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <FormControl>
                      <Input 
                        placeholder="Search by name, interest, tag..." 
                        {...field} 
                        className="pl-10 text-base md:text-sm"
                      />
                    </FormControl>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div className={cn(
              "grid grid-cols-1 gap-4",
              showDomainFilter && showRadiusFilter && "md:grid-cols-2",
            )}>
              {showDomainFilter && (
                <FormField
                  control={form.control}
                  name="domain"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-medium text-muted-foreground">Domain</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Computer Science" {...field} className="text-base md:text-sm"/>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
              {showRadiusFilter && (
                 <FormField
                  control={form.control}
                  name="radius"
                  render={({ field: { onChange, value } }) => (
                    <FormItem>
                      <FormLabel className="text-xs font-medium text-muted-foreground">Radius: {value} km</FormLabel>
                      <FormControl>
                        <Slider
                          value={[value || 10]}
                          onValueChange={(vals) => onChange(vals[0])}
                          max={100}
                          min={1}
                          step={1}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
            </div>
            
            <div className="flex flex-col sm:flex-row gap-2 justify-end pt-2">
              <Button type="button" variant="ghost" onClick={handleReset} size="sm">
                <RotateCcw className="mr-2 h-4 w-4" /> Reset
              </Button>
              {/* The submit button is less critical when filters apply on change */}
              {/* <Button type="submit" size="sm">
                <Filter className="mr-2 h-4 w-4" /> Apply Filters
              </Button> */}
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
