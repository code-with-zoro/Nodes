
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
import { useEffect, useCallback } from "react";
import { useDebounceCallback } from "usehooks-ts";


export const discoverFiltersSchema = z.object({
  searchTerm: z.string().optional(),
  domain: z.string().optional(),
  radius: z.number().min(1).max(100).optional().default(10),
});

type DiscoverFiltersValues = z.infer<typeof discoverFiltersSchema>;

interface DiscoverFiltersProps {
  onFilterChange: (filters: DiscoverFiltersValues) => void;
  initialValues?: Partial<DiscoverFiltersValues>;
}

export function DiscoverFilters({ onFilterChange, initialValues }: DiscoverFiltersProps) {
  const form = useForm<DiscoverFiltersValues>({
    resolver: zodResolver(discoverFiltersSchema),
    defaultValues: {
      searchTerm: initialValues?.searchTerm || "",
      domain: initialValues?.domain || "",
      radius: initialValues?.radius || 10,
    },
  });

  const debounced = useDebounceCallback(onFilterChange, 500);

  useEffect(() => {
    const subscription = form.watch((value) => {
      debounced(value as DiscoverFiltersValues);
    });
    return () => subscription.unsubscribe();
  }, [form, debounced]);

  const onSubmit = (values: DiscoverFiltersValues) => {
    onFilterChange(values);
    debounced.cancel();
  };

  const handleReset = () => {
    form.reset({ searchTerm: "", domain: "", radius: 10 });
    onFilterChange(form.getValues());
    debounced.cancel();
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
                        placeholder="Search by name, interest, domain..." 
                        {...field} 
                        className="pl-10 text-base md:text-sm" // Ensure consistent text size
                      />
                    </FormControl>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
              <FormField
                control={form.control}
                name="radius"
                render={({ field: { onChange, value } }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-medium text-muted-foreground">Radius: {value} km</FormLabel>
                    <FormControl>
                      <Slider
                        value={[value || 10]}
                        max={100}
                        min={1}
                        step={1}
                        onValueChange={(vals) => onChange(vals[0])}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <div className="flex flex-col sm:flex-row gap-2 justify-end pt-2">
              <Button type="button" variant="ghost" onClick={handleReset} size="sm">
                <RotateCcw className="mr-2 h-4 w-4" /> Reset
              </Button>
              <Button type="submit" size="sm">
                <Filter className="mr-2 h-4 w-4" /> Apply Filters
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
