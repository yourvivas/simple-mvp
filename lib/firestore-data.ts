import {
  addDoc,
  collection,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
} from "firebase/firestore"

import { db } from "@/lib/firebase"
import { PRODUCTS, type Product } from "@/lib/products-data"

export interface OrderItem {
  name: string
  price: number
  quantity: number
}

export interface Order {
  id: string
  orderId: string
  paymentKey?: string
  items: OrderItem[]
  total: number
  status: string
  paidAt: string
  userEmail: string
  userId?: string
}

export interface MemberRecord {
  id: string
  name: string
  email: string
  role: string
}

// ---------- 주문 ----------

export async function saveOrder(order: Omit<Order, "id">): Promise<void> {
  const payload: Record<string, unknown> = {
    ...order,
    createdAt: serverTimestamp(),
  }
  // Firestore는 undefined 값을 허용하지 않는다.
  for (const key of Object.keys(payload)) {
    if (payload[key] === undefined) delete payload[key]
  }
  await addDoc(collection(db, "orders"), payload)
}

export async function fetchOrdersByEmail(email: string): Promise<Order[]> {
  const q = query(collection(db, "orders"), where("userEmail", "==", email))
  const snap = await getDocs(q)
  const orders = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Order)
  return orders.sort((a, b) => (a.paidAt < b.paidAt ? 1 : -1))
}

export async function fetchAllOrders(): Promise<Order[]> {
  const snap = await getDocs(collection(db, "orders"))
  const orders = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Order)
  return orders.sort((a, b) => (a.paidAt < b.paidAt ? 1 : -1))
}

// ---------- 회원 ----------

export async function fetchAllMembers(): Promise<MemberRecord[]> {
  const q = query(collection(db, "users"), orderBy("createdAt", "asc"))
  const snap = await getDocs(q)
  return snap.docs.map((d) => {
    const data = d.data()
    return {
      id: d.id,
      name: data.name ?? "",
      email: data.email ?? "",
      role: data.role ?? "user",
    }
  })
}

// ---------- 상품 ----------

// Firestore products 컬렉션이 비어 있으면 기본 상품 데이터를 자동으로 채운다.
export async function fetchProducts(): Promise<Product[]> {
  const snap = await getDocs(collection(db, "products"))
  if (snap.empty) {
    await Promise.all(
      PRODUCTS.map((p) => setDoc(doc(db, "products", p.id), p))
    )
    return PRODUCTS
  }
  const products = snap.docs.map((d) => d.data() as Product)
  const order = new Map(PRODUCTS.map((p, i) => [p.id, i]))
  return products.sort(
    (a, b) => (order.get(a.id) ?? 999) - (order.get(b.id) ?? 999)
  )
}

export async function fetchProduct(id: string): Promise<Product | undefined> {
  const products = await fetchProducts()
  return products.find((p) => p.id === id)
}

// ---------- 리뷰 ----------

export interface Review {
  id: string
  userId: string
  userName: string
  userEmail: string
  rating: number
  title: string
  content: string
  imageUrls: string[]
  createdAt: string
}

export async function saveReview(review: Omit<Review, "id">): Promise<void> {
  const payload: Record<string, unknown> = {
    ...review,
    createdAt: serverTimestamp(),
  }
  for (const key of Object.keys(payload)) {
    if (payload[key] === undefined) delete payload[key]
  }
  await addDoc(collection(db, "reviews"), payload)
}

export async function fetchReviews(): Promise<Review[]> {
  const q = query(collection(db, "reviews"), orderBy("createdAt", "desc"))
  const snap = await getDocs(q)
  return snap.docs.map((d) => {
    const data = d.data()
    return {
      id: d.id,
      userId: data.userId ?? "",
      userName: data.userName ?? "익명",
      userEmail: data.userEmail ?? "",
      rating: data.rating ?? 5,
      title: data.title ?? "",
      content: data.content ?? "",
      imageUrls: data.imageUrls ?? [],
      createdAt: data.createdAt?.toDate?.()?.toISOString() ?? data.createdAt ?? "",
    } as Review
  })
}
