import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCheck, MessageSquare, UserPlus, Calendar, AlertCircle, FolderKanban, Bell } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useNotifications } from "@/contexts/NotificationContext";
import { formatDistanceToNow } from "date-fns";

export default function Notifications() {
  const { notifications, markAsRead, markAllAsRead } = useNotifications();

  const getIcon = (type: string) => {
    switch (type) {
      case "task":
        return CheckCheck;
      case "project":
        return FolderKanban;
      case "comment":
        return MessageSquare;
      case "deadline":
        return Calendar;
      default:
        return AlertCircle;
    }
  };

  const staticNotifications = [
    {
      id: 1,
      type: "task",
      icon: CheckCheck,
      title: "Task assigned to you",
      description: "Sarah assigned you to 'Design new landing page'",
      time: "5 minutes ago",
      unread: true,
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=sarah",
    },
    {
      id: 2,
      type: "comment",
      icon: MessageSquare,
      title: "New comment on your task",
      description: "Mike commented: 'Great progress on the API docs!'",
      time: "1 hour ago",
      unread: true,
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=mike",
    },
    {
      id: 3,
      type: "member",
      icon: UserPlus,
      title: "New team member",
      description: "Emily joined the 'Website Redesign' project",
      time: "3 hours ago",
      unread: true,
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=emily",
    },
    {
      id: 4,
      type: "deadline",
      icon: Calendar,
      title: "Upcoming deadline",
      description: "'Mobile App Development' is due in 2 days",
      time: "5 hours ago",
      unread: false,
    },
    {
      id: 5,
      type: "mention",
      icon: MessageSquare,
      title: "You were mentioned",
      description: "David mentioned you in a comment on 'Authentication flow'",
      time: "Yesterday",
      unread: false,
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=david",
    },
    {
      id: 6,
      type: "alert",
      icon: AlertCircle,
      title: "Task overdue",
      description: "'Review pull requests' is 1 day overdue",
      time: "2 days ago",
      unread: false,
    },
  ];

  const getIconColor = (type: string) => {
    switch (type) {
      case "task":
        return "bg-primary/10 text-primary";
      case "comment":
      case "mention":
        return "bg-accent/10 text-accent";
      case "member":
        return "bg-highlight/10 text-highlight";
      case "deadline":
        return "bg-muted text-muted-foreground";
      case "alert":
        return "bg-destructive/10 text-destructive";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-bold mb-2">Notifications</h1>
          <p className="text-muted-foreground">Stay updated with your team's activity</p>
        </div>
        <Button variant="outline" className="rounded-2xl" onClick={markAllAsRead}>
          <CheckCheck className="mr-2 h-4 w-4" />
          Mark all as read
        </Button>
      </div>

      {/* Notifications List */}
      <Card className="rounded-2xl border-border/40">
        <CardContent className="p-0 divide-y divide-border/40">
          {notifications.length === 0 && staticNotifications.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground">
              <Bell className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No notifications yet</p>
            </div>
          ) : (
            <>
              {notifications.map((notification) => {
                const Icon = getIcon(notification.type);
                return (
                  <div
                    key={notification.id}
                    onClick={() => markAsRead(notification.id)}
                    className={`p-6 hover:bg-accent/5 transition-colors cursor-pointer ${
                      !notification.read ? "bg-primary/5" : ""
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <div className={`w-12 h-12 rounded-2xl ${getIconColor(notification.type)} flex items-center justify-center flex-shrink-0`}>
                        <Icon className="h-6 w-6" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-4 mb-1">
                          <h3 className="font-semibold">{notification.title}</h3>
                          {!notification.read && (
                            <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0 mt-2" />
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">
                          {notification.message}
                        </p>
                        <span className="text-xs text-muted-foreground">
                          {formatDistanceToNow(notification.timestamp, { addSuffix: true })}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
              {staticNotifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`p-6 hover:bg-accent/5 transition-colors cursor-pointer ${
                    notification.unread ? "bg-primary/5" : ""
                  }`}
                >
                  <div className="flex items-start gap-4">
                    {notification.avatar ? (
                      <Avatar className="h-12 w-12">
                        <AvatarImage src={notification.avatar} />
                        <AvatarFallback>U</AvatarFallback>
                      </Avatar>
                    ) : (
                      <div className={`w-12 h-12 rounded-2xl ${getIconColor(notification.type)} flex items-center justify-center flex-shrink-0`}>
                        <notification.icon className="h-6 w-6" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4 mb-1">
                        <h3 className="font-semibold">{notification.title}</h3>
                        {notification.unread && (
                          <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0 mt-2" />
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">
                        {notification.description}
                      </p>
                      <span className="text-xs text-muted-foreground">
                        {notification.time}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
