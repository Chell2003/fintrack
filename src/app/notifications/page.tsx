
"use client";

import Link from "next/link";
import { ArrowLeft, Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";

export default function NotificationsPage() {
  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Header */}
      <div className="flex items-center p-4 border-b sticky top-0 bg-background z-10">
        <Link href="/profile" passHref>
          <Button asChild variant="ghost" size="icon" aria-label="Back to Profile">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <h1 className="text-xl font-semibold ml-2">Notification History</h1>
      </div>

      {/* Content Area */}
      <ScrollArea className="flex-grow p-4">
        <Card className="border-dashed mt-4">
            <CardContent className="p-6 text-center text-muted-foreground">
                <Bell className="mx-auto h-8 w-8 mb-2" />
                <p className="font-semibold">Coming Soon!</p>
                <p className="text-sm">
                    A history of your app notifications will be displayed here in a future update.
                </p>
                <Link href="/profile" passHref>
                    <Button variant="outline" size="sm" className="mt-4">
                        Go to Notification Settings
                    </Button>
                </Link>
            </CardContent>
        </Card>
      </ScrollArea>
    </div>
  );
}
