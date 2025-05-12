
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Filter, RotateCcw } from "lucide-react";

export const discoverFiltersSchema = z.object({
  searchTerm: z.string().optional(),
  domain: z.string().optional(),
  radius: z.number().min(1).max(100).optional().default(10),
});

type DiscoverFiltersValues = z.infer<typeof discoverFiltersSchema>;

interface DiscoverFiltersProps {
  onFilterChange: (filters: DiscoverFiltersValues) => void;
}

export function DiscoverFilters({ onFilterChange }: DiscoverFiltersProps) {
  const form = useForm<DiscoverFiltersValues>({
    resolver: zodResolver(discoverFiltersSchema),
    defaultValues: {
      searchTerm: "",
      domain: "",
      radius: 10,
    },
  });

  const onSubmit = (values: DiscoverFiltersValues) => {
    onFilterChange(values);
  };

  const handleReset = () => {
    form.reset();
    onFilterChange(form.getValues());
  }

  return (
    <Card className="mb-8 shadow-md">
      <CardHeader>
        <CardTitle className="text-lg">Filter Students</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="searchTerm"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Search Students</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Alice, AI, Computer Science, Hiking" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="domain"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Specific Domain</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Computer Science" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="radius"
              render={({ field: { onChange, value, ...restField } }) => (
                <FormItem>
                  <FormLabel>Within Radius: {value} km</FormLabel>
                  <FormControl>
                    <Slider
                      defaultValue={[value || 10]}
                      max={100}
                      min={1}
                      step={1}
                      onValueChange={(vals) => onChange(vals[0])}
                      {...restField}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <div className="flex flex-col sm:flex-row gap-2 justify-end">
              <Button type="button" variant="outline" onClick={handleReset}>
                <RotateCcw className="mr-2 h-4 w-4" /> Reset
              </Button>
              <Button type="submit">
                <Filter className="mr-2 h-4 w-4" /> Apply Filters
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}

