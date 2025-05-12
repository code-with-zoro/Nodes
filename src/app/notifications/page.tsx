"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Bell, Users, UserCheck } from 'lucide-react';
import { mockNotifications, mockCurrentUser } from '@/lib/mock-data';
import type { Notification } from '@/types';
import { NotificationItem } from '@/components/notifications/notification-item';
import { Skeleton } from '@/components/ui/skeleton';

async function getNotifications(): Promise<Notification[]> {
  // Simulate API delay
  return new Promise(resolve => {
    setTimeout(() => {
      resolve(mockNotifications.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
    }, 500);
  });
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchNotifications = useCallback(async () => {
    setIsLoading(true);
    const fetchedNotifications = await getNotifications();
    setNotifications(fetchedNotifications);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const friendActivityNotifications = notifications.filter(n => n.category === 'friend_activity');
  const generalNotifications = notifications.filter(n => n.category === 'general');

  const renderNotificationList = (list: Notification[], emptyMessage: string) => {
    if (isLoading) {
      return (
        <div className="space-y-3 p-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="flex items-center space-x-4">
              <Skeleton className="h-10 w-10 rounded-full" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-[250px]" />
                <Skeleton className="h-3 w-[200px]" />
              </div>
            </div>
          ))}
        </div>
      );
    }
    if (list.length === 0) {
      return <p className="text-center text-muted-foreground p-6">{emptyMessage}</p>;
    }
    return (
      <div className="space-y-1">
        {list.map(notification => (
          <NotificationItem key={notification.id} notification={notification} />
        ))}
      </div>
    );
  };

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold mb-8 text-foreground flex items-center">
        <Bell className="w-8 h-8 mr-2 text-primary" />
        Notifications
      </h1>

      <Card className="shadow-md">
        <Tabs defaultValue="general" className="w-full">
          <CardHeader className="p-0 border-b">
            <TabsList className="grid w-full grid-cols-2 rounded-none h-14">
              <TabsTrigger value="general" className="rounded-none text-sm data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none data-[state=active]:bg-transparent">
                <Users className="w-5 h-5 mr-2" /> General
              </TabsTrigger>
              <TabsTrigger value="friend_activity" className="rounded-none text-sm data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none data-[state=active]:bg-transparent">
                <UserCheck className="w-5 h-5 mr-2" /> Friend Activity
              </TabsTrigger>
            </TabsList>
          </CardHeader>
          <CardContent className="p-0">
            <TabsContent value="general" className="m-0">
              {renderNotificationList(generalNotifications, "No general notifications yet.")}
            </TabsContent>
            <TabsContent value="friend_activity" className="m-0">
              {renderNotificationList(friendActivityNotifications, "No friend activity notifications yet.")}
            </TabsContent>
          </CardContent>
        </Tabs>
      </Card>
    </div>
  );
}
