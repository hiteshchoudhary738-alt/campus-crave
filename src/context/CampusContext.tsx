import React, { createContext, useContext, useEffect, useState } from 'react';
import { toast } from 'sonner';
import {
  DEMO_HOSTELS,
  DEMO_RESTAURANTS,
  DEMO_STUDENTS,
  type SeedMenuItem,
  type SeedRestaurant,
} from '../data/demoSeed';
import {
  computeGroupSavings,
  validateAddCartItem,
  validateConsolidatedCheckout,
  validateJoinGroup,
  validateMemberPayment,
  validateQtyUpdate,
  type CampusGroupOrder,
  type ConsolidatedOrder,
  type GroupCartItem,
  type GroupMember,
  type LifecycleStage,
} from '../lib/groupOrderLogic';
import type { GroupSavingsResult } from '../lib/savingsEngine';
import type { ApiRestaurant, Role } from '../types/campus';
import { apiFetch } from '../lib/api';

export type {
  CampusGroupOrder,
  ConsolidatedOrder,
  GroupCartItem,
  GroupMember,
  LifecycleStage,
};

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
}

const DEFAULT_EXPIRES = () => Date.now() + 90 * 60 * 1000;

const INITIAL_GROUPS: CampusGroupOrder[] = [
  {
    id: 'grp-1',
    code: 'CRV482',
    groupName: 'F-Block Dinner',
    restaurantId: 'r-1',
    restaurantName: 'The Biryani House',
    hostId: 's-1',
    hostName: 'Aarav Sharma',
    hostel: 'F-Block',
    deadlineLabel: '9:00 PM Tonight',
    expiresAt: DEFAULT_EXPIRES(),
    paymentMode: 'individual',
    stage: 'joining',
    createdAt: 'Today, 7:30 PM',
    members: [
      { studentId: 's-1', studentName: 'Aarav Sharma', hostel: 'F-Block', paymentStatus: 'pending' },
      { studentId: 's-2', studentName: 'Meera Nair', hostel: 'F-Block', paymentStatus: 'pending' },
      { studentId: 's-3', studentName: 'Kabir Verma', hostel: 'F-Block', paymentStatus: 'pending' },
    ],
    items: [
      { id: 'gi-1', studentId: 's-1', studentName: 'Aarav Sharma', menuItem: DEMO_RESTAURANTS[0].items[0], quantity: 1 },
      { id: 'gi-2', studentId: 's-2', studentName: 'Meera Nair', menuItem: DEMO_RESTAURANTS[0].items[1], quantity: 1 },
      { id: 'gi-3', studentId: 's-3', studentName: 'Kabir Verma', menuItem: DEMO_RESTAURANTS[0].items[2], quantity: 2 },
    ],
  },
  {
    id: 'grp-2',
    code: 'CRV219',
    groupName: 'Hostel A Pizza Night',
    restaurantId: 'r-2',
    restaurantName: 'Crust & Co.',
    hostId: 's-6',
    hostName: 'Ishita Singh',
    hostel: 'Hostel A',
    deadlineLabel: '9:30 PM Tonight',
    expiresAt: DEFAULT_EXPIRES(),
    paymentMode: 'host',
    stage: 'joining',
    createdAt: 'Today, 8:00 PM',
    members: [
      { studentId: 's-6', studentName: 'Ishita Singh', hostel: 'Hostel A', paymentStatus: 'pending' },
      { studentId: 's-7', studentName: 'Rohan Kulkarni', hostel: 'Hostel A', paymentStatus: 'pending' },
    ],
    items: [
      { id: 'gi-4', studentId: 's-6', studentName: 'Ishita Singh', menuItem: DEMO_RESTAURANTS[1].items[0], quantity: 1 },
      { id: 'gi-5', studentId: 's-7', studentName: 'Rohan Kulkarni', menuItem: DEMO_RESTAURANTS[1].items[3], quantity: 2 },
    ],
  },
  {
    id: 'grp-3',
    code: 'CRV731',
    groupName: 'Hostel B Burger Run',
    restaurantId: 'r-3',
    restaurantName: 'Burger District',
    hostId: 's-8',
    hostName: 'Ananya Das',
    hostel: 'Hostel B',
    deadlineLabel: '10:00 PM Tonight',
    expiresAt: DEFAULT_EXPIRES(),
    paymentMode: 'individual',
    stage: 'joining',
    createdAt: 'Today, 8:15 PM',
    members: [
      { studentId: 's-8', studentName: 'Ananya Das', hostel: 'Hostel B', paymentStatus: 'pending' },
      { studentId: 's-9', studentName: 'Vikram Rao', hostel: 'Hostel B', paymentStatus: 'pending' },
    ],
    items: [
      { id: 'gi-6', studentId: 's-8', studentName: 'Ananya Das', menuItem: DEMO_RESTAURANTS[2].items[1], quantity: 1 },
      { id: 'gi-7', studentId: 's-9', studentName: 'Vikram Rao', menuItem: DEMO_RESTAURANTS[2].items[2], quantity: 1 },
    ],
  },
  {
    id: 'grp-4',
    code: 'CRV604',
    groupName: 'Hostel C Mess Skip',
    restaurantId: 'r-4',
    restaurantName: 'Ghar Ka Khana',
    hostId: 's-11',
    hostName: 'Aditya Mishra',
    hostel: 'Hostel C',
    deadlineLabel: '8:45 PM Tonight',
    expiresAt: DEFAULT_EXPIRES(),
    paymentMode: 'individual',
    stage: 'joining',
    createdAt: 'Today, 7:50 PM',
    members: [
      { studentId: 's-11', studentName: 'Aditya Mishra', hostel: 'Hostel C', paymentStatus: 'pending' },
    ],
    items: [
      { id: 'gi-8', studentId: 's-11', studentName: 'Aditya Mishra', menuItem: DEMO_RESTAURANTS[3].items[1], quantity: 1 },
    ],
  },
  {
    id: 'grp-5',
    code: 'CRV915',
    groupName: 'Late Night Coffee & Momos',
    restaurantId: 'r-8',
    restaurantName: 'Momo Nation',
    hostId: 's-14',
    hostName: 'Neha Tiwari',
    hostel: 'Hostel D',
    deadlineLabel: '10:30 PM Tonight',
    expiresAt: DEFAULT_EXPIRES(),
    paymentMode: 'host',
    stage: 'joining',
    createdAt: 'Today, 8:25 PM',
    members: [
      { studentId: 's-14', studentName: 'Neha Tiwari', hostel: 'Hostel D', paymentStatus: 'pending' },
      { studentId: 's-15', studentName: 'Arjun Kapoor', hostel: 'Hostel D', paymentStatus: 'pending' },
    ],
    items: [
      { id: 'gi-9', studentId: 's-14', studentName: 'Neha Tiwari', menuItem: DEMO_RESTAURANTS[7].items[1], quantity: 1 },
      { id: 'gi-10', studentId: 's-15', studentName: 'Arjun Kapoor', menuItem: DEMO_RESTAURANTS[7].items[2], quantity: 1 },
    ],
  },
];

interface CampusContextValue {
  role: Role;
  setRole: (r: Role) => void;
  activeStudent: { id: string; name: string; email: string; hostel: string };
  setActiveStudentById: (id: string) => void;
  setStudentHostel: (hostel: string) => void;
  restaurants: SeedRestaurant[];
  toggleMenuAvailability: (restaurantId: string, itemId: string) => void;
  addMenuItem: (restaurantId: string, item: Omit<SeedMenuItem, 'id' | 'restaurantId'>) => void;
  editMenuItem: (restaurantId: string, itemId: string, patch: Partial<Pick<SeedMenuItem, 'name' | 'price' | 'description'>>) => void;
  deleteMenuItem: (restaurantId: string, itemId: string) => void;
  updateRestaurantProfile: (restaurantId: string, patch: Partial<Pick<SeedRestaurant, 'name' | 'description' | 'upiId' | 'isOpen'>>) => void;
  groups: CampusGroupOrder[];
  activeGroupCode: string;
  setActiveGroupCode: (code: string) => void;
  createGroupOrder: (input: {
    groupName: string;
    restaurantId: string;
    hostel: string;
    deadlineLabel: string;
    deadlineMinutes?: number;
    paymentMode: 'individual' | 'host';
  }) => CampusGroupOrder;
  joinGroupByCode: (code: string, student?: { id: string; name: string; hostel: string }) => boolean;
  leaveGroup: (groupCode: string) => void;
  cancelGroup: (groupCode: string) => void;
  addGroupCartItem: (groupCode: string, item: SeedMenuItem, student?: { id: string; name: string }) => void;
  updateGroupItemQty: (groupCode: string, cartItemId: string, delta: number) => void;
  lockGroupOrder: (groupCode: string) => void;
  simulateMemberPayment: (groupCode: string, studentId: string, succeed: boolean) => void;
  simulateHostPayment: (groupCode: string, succeed: boolean) => void;
  placeConsolidatedGroupOrder: (groupCode: string) => ConsolidatedOrder | null;
  orders: ConsolidatedOrder[];
  updateOrderStage: (orderId: string, stage: LifecycleStage) => void;
  rejectOrder: (orderId: string, reason: string) => void;
  placeSoloOrder: (input: {
    restaurant: SeedRestaurant;
    items: Array<{ item: SeedMenuItem; qty: number }>;
    paymentMethod: 'UPI' | 'COD';
    hostel: string;
  }) => ConsolidatedOrder;
  getGroupSavings: (group: CampusGroupOrder) => GroupSavingsResult;
  simulateFBlockJudgeDemo: () => string;
  notifications: AppNotification[];
  markAllNotificationsRead: () => void;
}

function mapApiRestaurant(api: ApiRestaurant): SeedRestaurant {
  const demo = DEMO_RESTAURANTS.find(
    (r) => r.name.toLowerCase() === api.restaurant_name.toLowerCase()
  );

  const items: SeedMenuItem[] = (api.menu_items ?? []).map((item) => {
    const oldItem = demo?.items.find(
      (i) => i.name.toLowerCase() === item.item_name.toLowerCase()
    );

    return {
      id: item.id,
      restaurantId: api.id,
      name: item.item_name,
      description: item.description ?? '',
      price: Number(item.price),
      category: oldItem?.category ?? 'Popular Items',
      image: item.image_url || oldItem?.image || demo?.image || '',
      isVeg: item.is_vegetarian,
      isAvailable: item.is_available,
      prepTime: item.preparation_time,
      popular: oldItem?.popular ?? false,
    };
  });

  const averagePrice = items.length
    ? Math.round(items.reduce((sum, item) => sum + item.price, 0) / items.length)
    : 0;

  return {
    id: api.id,
    name: api.restaurant_name,
    cuisine: api.category,
    description: api.description ?? '',
    rating: Number(api.rating ?? 4.5),
    deliveryTimeMins: api.delivery_time_mins ?? 25,
    costForOne: averagePrice,
    address: api.address,
    upiId: api.upi_id ?? '',
    image: api.cover_url || api.logo_url || demo?.image || '',
    isOpen: api.is_open,
    isSimulatedDemo: true,
    offerBanner: demo?.offerBanner ?? 'Campus Crave special offers',
    items,
    offers: (demo?.offers ?? []).map((offer) => ({
      ...offer,
      restaurantId: api.id,
    })),
  };
}

const CampusContext = createContext<CampusContextValue | null>(null);

export function CampusProvider({ children }: { children: React.ReactNode }) {
  const [role, setRole] = useState<Role>(() => {
    try {
      const saved = localStorage.getItem('cc2_role');
      return saved === 'partner' || saved === 'admin' ? saved : 'student';
    } catch {
      return 'student';
    }
  });
  const [activeStudent, setActiveStudent] = useState(() => ({
    id: DEMO_STUDENTS[0].id,
    name: DEMO_STUDENTS[0].name,
    email: DEMO_STUDENTS[0].email,
    hostel: DEMO_STUDENTS[0].hostel,
  }));
  const [restaurants, setRestaurants] = useState<SeedRestaurant[]>(() => {
    try {
      const saved = localStorage.getItem('cc2_restaurants');
      return saved ? (JSON.parse(saved) as SeedRestaurant[]) : DEMO_RESTAURANTS;
    } catch {
      return DEMO_RESTAURANTS;
    }
  });
  const [restaurantsLoaded, setRestaurantsLoaded] = useState(false);

  const [groups, setGroups] = useState<CampusGroupOrder[]>(() => {
    try {
      const saved = localStorage.getItem('cc2_groups');
      if (saved) {
        const parsed = JSON.parse(saved) as CampusGroupOrder[];
        return parsed.map((g) => ({
          ...g,
          expiresAt: g.expiresAt || DEFAULT_EXPIRES(),
        }));
      }
      return INITIAL_GROUPS;
    } catch {
      return INITIAL_GROUPS;
    }
  });

  useEffect(() => {
    let cancelled = false;

    async function loadRestaurants() {
      try {
        const response = await apiFetch<{ restaurants: ApiRestaurant[] }>(
          '/api/restaurants'
        );

        if (cancelled) return;

        const loadedRestaurants = response.restaurants.map(mapApiRestaurant);

        if (loadedRestaurants.length > 0) {
          setRestaurants(loadedRestaurants);

          setGroups((previousGroups) =>
            previousGroups.map((group) => {
              const restaurant = loadedRestaurants.find(
                (r) =>
                  r.name.toLowerCase() === group.restaurantName.toLowerCase()
              );

              if (!restaurant) return group;

              return {
                ...group,
                restaurantId: restaurant.id,
                items: group.items.map((cartItem) => {
                  const matchedItem = restaurant.items.find(
                    (item) =>
                      item.name.toLowerCase() ===
                      cartItem.menuItem.name.toLowerCase()
                  );

                  return {
                    ...cartItem,
                    menuItem: matchedItem ?? {
                      ...cartItem.menuItem,
                      restaurantId: restaurant.id,
                    },
                  };
                }),
              };
            })
          );
        }
      } catch (error) {
        console.error('Failed to load Supabase restaurants:', error);
        toast.error('Using demo restaurants. Supabase data could not be loaded.');
      } finally {
        if (!cancelled) setRestaurantsLoaded(true);
      }
    }

    loadRestaurants();

    return () => {
      cancelled = true;
    };
  }, []);
  const [activeGroupCode, setActiveGroupCode] = useState<string>('CRV482');
  const [orders, setOrders] = useState<ConsolidatedOrder[]>(() => {
    try {
      const saved = localStorage.getItem('cc2_orders');
      return saved
        ? (JSON.parse(saved) as ConsolidatedOrder[])
        : [
            {
              id: 'ord-seed-1',
              orderNumber: 'CC84120',
              groupCode: 'CRV108',
              groupName: 'Hostel A Biryani Squad',
              restaurantId: 'r-1',
              restaurantName: 'The Biryani House',
              hostel: 'Hostel A',
              placedBy: 'Ishita Singh',
              orderType: 'group',
              paymentMode: 'individual',
              subtotal: 1180,
              discountAmount: 177,
              deliveryFee: 0,
              grandTotal: 1003,
              stage: 'preparing',
              itemsCount: 7,
              memberCount: 5,
              itemsSummary: ['4x Hyderabadi Chicken Biryani', '3x Paneer Dum Biryani'],
              participantBreakdown: [
                { studentName: 'Ishita Singh', items: ['2x Hyderabadi Chicken Biryani'], total: 378 },
                { studentName: 'Rohan Kulkarni', items: ['2x Hyderabadi Chicken Biryani'], total: 378 },
                { studentName: 'Tanvi Roy', items: ['3x Paneer Dum Biryani'], total: 424 },
              ],
              createdAt: 'Today, 6:45 PM',
            },
          ];
    } catch {
      return [];
    }
  });
  const [notifications, setNotifications] = useState<AppNotification[]>([
    {
      id: 'notif-1',
      title: 'Welcome to Campus Crave 2.0',
      message: 'Try the F-Block Dinner group order or AI Budget Assistant.',
      createdAt: 'Just now',
      read: false,
    },
  ]);

  useEffect(() => {
    localStorage.setItem('cc2_role', role);
  }, [role]);

  useEffect(() => {
    if (restaurantsLoaded) {
      localStorage.setItem('cc2_restaurants', JSON.stringify(restaurants));
    }
  }, [restaurants, restaurantsLoaded]);

  useEffect(() => {
    localStorage.setItem('cc2_groups', JSON.stringify(groups));
  }, [groups]);

  useEffect(() => {
    localStorage.setItem('cc2_orders', JSON.stringify(orders));
  }, [orders]);

  const pushNotification = (title: string, message: string) => {
    setNotifications((prev) => [
      { id: `notif-${Date.now()}`, title, message, createdAt: 'Just now', read: false },
      ...prev.slice(0, 14),
    ]);
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const setActiveStudentById = (id: string) => {
    const found = DEMO_STUDENTS.find((s) => s.id === id);
    if (found) {
      setActiveStudent({
        id: found.id,
        name: found.name,
        email: found.email,
        hostel: found.hostel,
      });
      toast.info(`Switched active student to ${found.name} (${found.hostel})`);
    }
  };

  const setStudentHostel = (hostel: string) => {
    setActiveStudent((prev) => ({ ...prev, hostel }));
    toast.success(`Campus delivery point set to ${hostel}`);
  };

  const toggleMenuAvailability = (restaurantId: string, itemId: string) => {
    setRestaurants((prev) =>
      prev.map((r) =>
        r.id !== restaurantId
          ? r
          : {
              ...r,
              items: r.items.map((it) =>
                it.id === itemId ? { ...it, isAvailable: !it.isAvailable } : it
              ),
            }
      )
    );
    toast.success('Menu item availability updated');
  };

  const addMenuItem = (
    restaurantId: string,
    item: Omit<SeedMenuItem, 'id' | 'restaurantId'>
  ) => {
    const newItem: SeedMenuItem = {
      ...item,
      id: `m-${Date.now()}`,
      restaurantId,
    };
    setRestaurants((prev) =>
      prev.map((r) => (r.id === restaurantId ? { ...r, items: [newItem, ...r.items] } : r))
    );
    toast.success(`${item.name} published to menu`);
  };

  const editMenuItem = (
    restaurantId: string,
    itemId: string,
    patch: Partial<Pick<SeedMenuItem, 'name' | 'price' | 'description'>>
  ) => {
    setRestaurants((prev) =>
      prev.map((r) =>
        r.id !== restaurantId
          ? r
          : {
              ...r,
              items: r.items.map((it) => (it.id === itemId ? { ...it, ...patch } : it)),
            }
      )
    );
    toast.success('Menu item updated');
  };

  const deleteMenuItem = (restaurantId: string, itemId: string) => {
    setRestaurants((prev) =>
      prev.map((r) =>
        r.id !== restaurantId
          ? r
          : { ...r, items: r.items.filter((it) => it.id !== itemId) }
      )
    );
    toast.success('Menu item deleted');
  };

  const updateRestaurantProfile = (
    restaurantId: string,
    patch: Partial<Pick<SeedRestaurant, 'name' | 'description' | 'upiId' | 'isOpen'>>
  ) => {
    setRestaurants((prev) =>
      prev.map((r) => (r.id === restaurantId ? { ...r, ...patch } : r))
    );
    toast.success('Restaurant profile updated');
  };

  const createGroupOrder = (input: {
    groupName: string;
    restaurantId: string;
    hostel: string;
    deadlineLabel: string;
    deadlineMinutes?: number;
    paymentMode: 'individual' | 'host';
  }) => {
    const restaurant = restaurants.find((r) => r.id === input.restaurantId) ?? restaurants[0];
    const code = `CRV${Math.floor(100 + Math.random() * 899)}`;
    const mins = input.deadlineMinutes ?? 45;
    const newGroup: CampusGroupOrder = {
      id: `grp-${Date.now()}`,
      code,
      groupName: input.groupName.trim() || `${input.hostel} Group Order`,
      restaurantId: restaurant.id,
      restaurantName: restaurant.name,
      hostId: activeStudent.id,
      hostName: activeStudent.name,
      hostel: input.hostel || DEMO_HOSTELS[0].name,
      deadlineLabel: input.deadlineLabel || `In ${mins} mins`,
      expiresAt: Date.now() + mins * 60 * 1000,
      paymentMode: input.paymentMode,
      stage: 'joining',
      members: [
        {
          studentId: activeStudent.id,
          studentName: activeStudent.name,
          hostel: activeStudent.hostel,
          paymentStatus: 'pending',
        },
      ],
      items: [],
      createdAt: 'Just now',
    };

    setGroups((prev) => [newGroup, ...prev]);
    setActiveGroupCode(code);
    pushNotification('Group Created', `${newGroup.groupName} (${code}) created for ${restaurant.name}.`);
    toast.success(`Group "${newGroup.groupName}" created! Invite code: ${code}`);
    return newGroup;
  };

  const joinGroupByCode = (
    code: string,
    student?: { id: string; name: string; hostel: string }
  ) => {
    const normalized = code.trim().toUpperCase();
    const target = groups.find((g) => g.code.toUpperCase() === normalized);
    const joiner = student ?? activeStudent;

    const check = validateJoinGroup(target, joiner.id);
    if (!check.ok || !target) {
      toast.error(check.error ?? 'Unable to join group');
      return false;
    }

    setGroups((prev) =>
      prev.map((g) =>
        g.code !== target.code
          ? g
          : {
              ...g,
              stage: 'joining',
              members: [
                ...g.members,
                {
                  studentId: joiner.id,
                  studentName: joiner.name,
                  hostel: joiner.hostel,
                  paymentStatus: 'pending',
                },
              ],
            }
      )
    );
    setActiveGroupCode(target.code);
    pushNotification('Member Joined', `${joiner.name} joined ${target.groupName}.`);
    toast.success(`${joiner.name} joined ${target.groupName}!`);
    return true;
  };

  const leaveGroup = (groupCode: string) => {
    const target = groups.find((g) => g.code === groupCode);
    if (!target) return;
    if (target.hostId === activeStudent.id) {
      toast.error('Host cannot leave; use Cancel Group instead.');
      return;
    }
    if (target.stage !== 'joining' && target.stage !== 'created') {
      toast.error('Cannot leave after the group cart is locked.');
      return;
    }
    setGroups((prev) =>
      prev.map((g) =>
        g.code !== groupCode
          ? g
          : {
              ...g,
              members: g.members.filter((m) => m.studentId !== activeStudent.id),
              items: g.items.filter((i) => i.studentId !== activeStudent.id),
            }
      )
    );
    toast.info(`${activeStudent.name} left ${target.groupName}`);
  };

  const cancelGroup = (groupCode: string) => {
    const target = groups.find((g) => g.code === groupCode);
    if (!target) return;
    if (target.hostId !== activeStudent.id) {
      toast.error('Only the group host can cancel this group.');
      return;
    }
    setGroups((prev) =>
      prev.map((g) => (g.code === groupCode ? { ...g, stage: 'cancelled' } : g))
    );
    pushNotification('Group Cancelled', `${target.groupName} (${target.code}) was cancelled by host.`);
    toast.info(`Group ${target.groupName} cancelled.`);
  };

  const addGroupCartItem = (
    groupCode: string,
    item: SeedMenuItem,
    student?: { id: string; name: string }
  ) => {
    const actor = student ?? activeStudent;
    const target = groups.find((g) => g.code === groupCode);
    const rest = restaurants.find((r) => r.id === item.restaurantId);
    const check = validateAddCartItem(target, rest, item);
    if (!check.ok || !target) {
      toast.error(check.error ?? 'Cannot add item');
      return;
    }

    setGroups((prev) =>
      prev.map((g) => {
        if (g.code !== groupCode) return g;
        const memberExists = g.members.some((m) => m.studentId === actor.id);
        const members = memberExists
          ? g.members
          : [
              ...g.members,
              {
                studentId: actor.id,
                studentName: actor.name,
                hostel: g.hostel,
                paymentStatus: 'pending' as const,
              },
            ];

        const existingLine = g.items.find(
          (l) => l.studentId === actor.id && l.menuItem.id === item.id
        );
        const items = existingLine
          ? g.items.map((l) =>
              l.id === existingLine.id ? { ...l, quantity: l.quantity + 1 } : l
            )
          : [
              ...g.items,
              {
                id: `gi-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                studentId: actor.id,
                studentName: actor.name,
                menuItem: item,
                quantity: 1,
              },
            ];
        return { ...g, members, items };
      })
    );
    toast.success(`${item.name} added for ${actor.name}`);
  };

  const updateGroupItemQty = (groupCode: string, cartItemId: string, delta: number) => {
    const target = groups.find((g) => g.code === groupCode);
    const check = validateQtyUpdate(target, cartItemId, activeStudent.id);
    if (!check.ok) {
      toast.error(check.error ?? 'Cannot update item');
      return;
    }
    setGroups((prev) =>
      prev.map((g) => {
        if (g.code !== groupCode) return g;
        return {
          ...g,
          items: g.items
            .map((l) => (l.id === cartItemId ? { ...l, quantity: l.quantity + delta } : l))
            .filter((l) => l.quantity > 0),
        };
      })
    );
  };

  const lockGroupOrder = (groupCode: string) => {
    const target = groups.find((g) => g.code === groupCode);
    if (!target || target.items.length === 0) {
      toast.error('Cannot lock an empty group cart.');
      return;
    }
    setGroups((prev) =>
      prev.map((g) => (g.code === groupCode ? { ...g, stage: 'locked' } : g))
    );
    toast.success('Group cart locked! Ready for split or host payment.');
  };

  const simulateMemberPayment = (groupCode: string, studentId: string, succeed: boolean) => {
    const target = groups.find((g) => g.code === groupCode);
    const check = validateMemberPayment(target, studentId);
    if (!check.ok) {
      toast.error(check.error ?? 'Payment validation failed');
      return;
    }

    setGroups((prev) =>
      prev.map((g) => {
        if (g.code !== groupCode) return g;
        const members = g.members.map((m) =>
          m.studentId === studentId
            ? { ...m, paymentStatus: succeed ? ('paid' as const) : ('failed' as const) }
            : m
        );
        const allPaid = members.every((m) => {
          const hasItems = g.items.some((i) => i.studentId === m.studentId);
          return !hasItems || m.paymentStatus === 'paid';
        });
        return { ...g, members, stage: allPaid ? 'paid' : g.stage };
      })
    );
    if (succeed) {
      toast.success('Simulated UPI payment succeeded');
    } else {
      toast.error('Simulated UPI payment failed — student can retry');
    }
  };

  const simulateHostPayment = (groupCode: string, succeed: boolean) => {
    const target = groups.find((g) => g.code === groupCode);
    if (!target || target.stage !== 'locked') {
      toast.error('Group cart must be locked before payment.');
      return;
    }
    if (target.members.every((m) => m.paymentStatus === 'paid')) {
      toast.error('Duplicate payment blocked: group is already paid.');
      return;
    }

    setGroups((prev) =>
      prev.map((g) => {
        if (g.code !== groupCode) return g;
        const status = succeed ? ('paid' as const) : ('failed' as const);
        return {
          ...g,
          members: g.members.map((m) => ({ ...m, paymentStatus: status })),
          stage: succeed ? 'paid' : g.stage,
        };
      })
    );
    if (succeed) {
      toast.success('Host paid full group bill (Simulated UPI)');
    } else {
      toast.error('Host payment simulation failed — please retry');
    }
  };

  const getGroupSavings = (group: CampusGroupOrder): GroupSavingsResult =>
    computeGroupSavings(group);

  const placeConsolidatedGroupOrder = (groupCode: string): ConsolidatedOrder | null => {
    const group = groups.find((g) => g.code === groupCode);
    const check = validateConsolidatedCheckout(group);
    if (!check.ok || !group) {
      toast.error(check.error ?? 'Cannot place consolidated order');
      return null;
    }

    const savings = getGroupSavings(group);
    const participantBreakdown = group.members
      .map((m) => {
        const mItems = group.items.filter((i) => i.studentId === m.studentId);
        return {
          studentName: m.studentName,
          items: mItems.map((i) => `${i.quantity}x ${i.menuItem.name}`),
          total: mItems.reduce((s, i) => s + i.menuItem.price * i.quantity, 0),
        };
      })
      .filter((p) => p.items.length > 0);

    const newOrder: ConsolidatedOrder = {
      id: `ord-${Date.now()}`,
      orderNumber: `CC${Math.floor(10000 + Math.random() * 89999)}`,
      groupCode: group.code,
      groupName: group.groupName,
      restaurantId: group.restaurantId,
      restaurantName: group.restaurantName,
      hostel: group.hostel,
      placedBy: group.hostName,
      orderType: 'group',
      paymentMode: group.paymentMode,
      subtotal: savings.subtotal,
      discountAmount: savings.discountAmount,
      deliveryFee: savings.deliveryFee,
      grandTotal: savings.grandTotal,
      stage: 'paid',
      itemsCount: group.items.reduce((s, i) => s + i.quantity, 0),
      memberCount: group.members.length,
      itemsSummary: group.items.map(
        (i) => `${i.quantity}x ${i.menuItem.name} (${i.studentName.split(' ')[0]})`
      ),
      participantBreakdown,
      createdAt: 'Just now',
    };

    setOrders((prev) => [newOrder, ...prev]);
    setGroups((prev) =>
      prev.map((g) => (g.code === groupCode ? { ...g, stage: 'paid' } : g))
    );
    pushNotification(
      `Order ${newOrder.orderNumber} Confirmed`,
      `${group.groupName} sent to ${group.restaurantName}. All ${group.members.length} participants notified.`
    );
    toast.success(
      `Consolidated order ${newOrder.orderNumber} sent to ${group.restaurantName}!`
    );
    return newOrder;
  };

  const updateOrderStage = (orderId: string, stage: LifecycleStage) => {
    let linkedGroupCode: string | undefined;
    let ordNumber = '';
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id === orderId) {
          linkedGroupCode = o.groupCode;
          ordNumber = o.orderNumber;
          return { ...o, stage };
        }
        return o;
      })
    );
    if (linkedGroupCode) {
      setGroups((prev) =>
        prev.map((g) => (g.code === linkedGroupCode ? { ...g, stage } : g))
      );
    }
    pushNotification('Order Status Updated', `${ordNumber || 'Order'} is now ${stage.replace(/_/g, ' ')}.`);
    toast.success(`Order status updated to "${stage.replace(/_/g, ' ')}"`);
  };

  const rejectOrder = (orderId: string, reason: string) => {
    let linkedGroupCode: string | undefined;
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id === orderId) {
          linkedGroupCode = o.groupCode;
          return { ...o, stage: 'rejected', rejectionReason: reason };
        }
        return o;
      })
    );
    if (linkedGroupCode) {
      setGroups((prev) =>
        prev.map((g) => (g.code === linkedGroupCode ? { ...g, stage: 'rejected' } : g))
      );
    }
    pushNotification('Order Rejected', `Order rejected: ${reason}. Simulated refund initiated.`);
    toast.error(`Order rejected (${reason}). Simulated refund initiated.`);
  };

  const placeSoloOrder = (input: {
    restaurant: SeedRestaurant;
    items: Array<{ item: SeedMenuItem; qty: number }>;
    paymentMethod: 'UPI' | 'COD';
    hostel: string;
  }): ConsolidatedOrder => {
    const subtotal = input.items.reduce((s, x) => s + x.item.price * x.qty, 0);
    const deliveryFee = 25;
    const newOrder: ConsolidatedOrder = {
      id: `ord-${Date.now()}`,
      orderNumber: `CC${Math.floor(10000 + Math.random() * 89999)}`,
      restaurantId: input.restaurant.id,
      restaurantName: input.restaurant.name,
      hostel: input.hostel,
      placedBy: activeStudent.name,
      orderType: 'individual',
      paymentMode: input.paymentMethod,
      subtotal,
      discountAmount: 0,
      deliveryFee,
      grandTotal: subtotal + deliveryFee,
      stage: 'paid',
      itemsCount: input.items.reduce((s, x) => s + x.qty, 0),
      memberCount: 1,
      itemsSummary: input.items.map((x) => `${x.qty}x ${x.item.name}`),
      createdAt: 'Just now',
    };
    setOrders((prev) => [newOrder, ...prev]);
    toast.success(`Solo order ${newOrder.orderNumber} placed!`);
    return newOrder;
  };

  const simulateFBlockJudgeDemo = (): string => {
    const code = `FBLK${Math.floor(10 + Math.random() * 89)}`;
    const biryaniRest = restaurants[0];
    const students = DEMO_STUDENTS.slice(0, 5);
    const demoGroup: CampusGroupOrder = {
      id: `grp-demo-${Date.now()}`,
      code,
      groupName: 'F-Block Dinner',
      restaurantId: biryaniRest.id,
      restaurantName: biryaniRest.name,
      hostId: students[0].id,
      hostName: students[0].name,
      hostel: 'F-Block',
      deadlineLabel: '9:00 PM Tonight',
      expiresAt: DEFAULT_EXPIRES(),
      paymentMode: 'individual',
      stage: 'joining',
      createdAt: 'Just now',
      members: students.map((s) => ({
        studentId: s.id,
        studentName: s.name,
        hostel: 'F-Block',
        paymentStatus: 'pending',
      })),
      items: [
        { id: `gi-d1-${Date.now()}`, studentId: students[0].id, studentName: students[0].name, menuItem: biryaniRest.items[0], quantity: 2 },
        { id: `gi-d2-${Date.now()}`, studentId: students[1].id, studentName: students[1].name, menuItem: biryaniRest.items[1], quantity: 2 },
        { id: `gi-d3-${Date.now()}`, studentId: students[2].id, studentName: students[2].name, menuItem: biryaniRest.items[0], quantity: 2 },
        { id: `gi-d4-${Date.now()}`, studentId: students[3].id, studentName: students[3].name, menuItem: biryaniRest.items[2], quantity: 2 },
        { id: `gi-d5-${Date.now()}`, studentId: students[4].id, studentName: students[4].name, menuItem: biryaniRest.items[1], quantity: 1 },
      ],
    };

    setGroups((prev) => [demoGroup, ...prev]);
    setActiveGroupCode(code);
    toast.success(`"F-Block Dinner" (${code}) ready with 5 students & 20% Squad Feast savings unlocked!`);
    return code;
  };

  return (
    <CampusContext.Provider
      value={{
        role,
        setRole,
        activeStudent,
        setActiveStudentById,
        setStudentHostel,
        restaurants,
        toggleMenuAvailability,
        addMenuItem,
        editMenuItem,
        deleteMenuItem,
        updateRestaurantProfile,
        groups,
        activeGroupCode,
        setActiveGroupCode,
        createGroupOrder,
        joinGroupByCode,
        leaveGroup,
        cancelGroup,
        addGroupCartItem,
        updateGroupItemQty,
        lockGroupOrder,
        simulateMemberPayment,
        simulateHostPayment,
        placeConsolidatedGroupOrder,
        orders,
        updateOrderStage,
        rejectOrder,
        placeSoloOrder,
        getGroupSavings,
        simulateFBlockJudgeDemo,
        notifications,
        markAllNotificationsRead,
      }}
    >
      {children}
    </CampusContext.Provider>
  );
}

export function useCampus() {
  const ctx = useContext(CampusContext);
  if (!ctx) throw new Error('useCampus must be used inside CampusProvider');
  return ctx;
}
