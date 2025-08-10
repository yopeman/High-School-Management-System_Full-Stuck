"use client"

import type React from "react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

interface SectionPlaceholderProps {
  title: string
  description: string
  icon: React.ComponentType<{ className?: string }>
  features?: string[]
}

export function SectionPlaceholder({ title, description, icon: Icon, features }: SectionPlaceholderProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <div className="p-3 rounded-lg bg-primary text-primary-foreground">
          <Icon className="h-8 w-8" />
        </div>
        <div>
          <h2 className="text-3xl font-bold">{title}</h2>
          <p className="text-muted-foreground">{description}</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Coming Soon</CardTitle>
          <CardDescription>This section is under development</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <p>This {title.toLowerCase()} section will include:</p>
            {features && (
              <div className="flex flex-wrap gap-2">
                {features.map((feature, index) => (
                  <Badge key={index} variant="outline">
                    {feature}
                  </Badge>
                ))}
              </div>
            )}
            <Button className="mt-4">Get Started</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
