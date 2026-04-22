import {
  getEvents,
  addEvent,
  updateEvent,
  deleteEvent,
  getCategories,
  addCategory,
  updateCategory,
  deleteCategory,
} from "@/lib/storage";
import { supabase } from "@/lib/supabase";

jest.mock("@/lib/supabase", () => ({
  supabase: {
    from: jest.fn(),
  },
}));

const mockFrom = supabase.from as jest.Mock;

function mockChain(returnValue: { data?: unknown; error?: unknown }) {
  const chain: Record<string, jest.Mock> = {};
  const self = () => chain;
  const resolved = () => Promise.resolve(returnValue);

  chain.select = jest.fn().mockReturnValue(chain);
  chain.insert = jest.fn().mockReturnValue(chain);
  chain.update = jest.fn().mockReturnValue(chain);
  chain.delete = jest.fn().mockReturnValue(chain);
  // eq can be chained further OR be terminal — support both
  chain.eq = jest.fn().mockImplementation(() => ({
    ...chain,
    then: resolved().then.bind(resolved()),
  }));
  chain.order = jest.fn().mockResolvedValue(returnValue);
  chain.single = jest.fn().mockResolvedValue(returnValue);

  // make chain itself thenable for cases where eq is awaited directly
  Object.defineProperty(chain, "then", {
    get: () => resolved().then.bind(resolved()),
  });

  mockFrom.mockReturnValue(chain);
  return chain;
}

const USER_ID = "user-123";

describe("getEvents", () => {
  it("사용자 일정을 조회하여 camelCase로 반환한다", async () => {
    const row = {
      id: "e1",
      title: "회의",
      date: "2026-04-22",
      start_time: "09:00",
      end_time: "10:00",
      category_id: "cat1",
      memo: "준비물 챙기기",
    };
    mockChain({ data: [row], error: null });

    const events = await getEvents(USER_ID);
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({
      id: "e1",
      title: "회의",
      date: "2026-04-22",
      startTime: "09:00",
      endTime: "10:00",
      categoryId: "cat1",
      memo: "준비물 챙기기",
    });
  });

  it("데이터가 없으면 빈 배열을 반환한다", async () => {
    mockChain({ data: null, error: null });
    const events = await getEvents(USER_ID);
    expect(events).toEqual([]);
  });

  it("Supabase 오류 시 throw한다", async () => {
    mockChain({ data: null, error: new Error("DB error") });
    await expect(getEvents(USER_ID)).rejects.toThrow("DB error");
  });
});

describe("addEvent", () => {
  it("일정을 추가하고 camelCase로 반환한다", async () => {
    const newEvent = {
      title: "점심",
      date: "2026-04-22",
      startTime: "12:00",
      endTime: "13:00",
      categoryId: "cat1",
      memo: "",
    };
    const inserted = {
      id: "e2",
      title: "점심",
      date: "2026-04-22",
      start_time: "12:00",
      end_time: "13:00",
      category_id: "cat1",
      memo: "",
    };
    mockChain({ data: inserted, error: null });

    const result = await addEvent(newEvent, USER_ID);
    expect(result.id).toBe("e2");
    expect(result.startTime).toBe("12:00");
  });
});

describe("updateEvent", () => {
  it("일정을 수정한다", async () => {
    mockChain({ data: null, error: null });
    await expect(updateEvent("e1", { title: "수정된 회의" })).resolves.toBeUndefined();
  });

  it("Supabase 오류 시 throw한다", async () => {
    mockChain({ data: null, error: new Error("update failed") });
    await expect(updateEvent("e1", { title: "x" })).rejects.toThrow("update failed");
  });
});

describe("deleteEvent", () => {
  it("일정을 삭제한다", async () => {
    mockChain({ data: null, error: null });
    await expect(deleteEvent("e1")).resolves.toBeUndefined();
  });

  it("Supabase 오류 시 throw한다", async () => {
    mockChain({ data: null, error: new Error("delete failed") });
    await expect(deleteEvent("e1")).rejects.toThrow("delete failed");
  });
});

describe("getCategories", () => {
  it("사용자 카테고리를 조회한다", async () => {
    mockChain({ data: [{ id: "c1", name: "업무", color: "#0ea5e9" }], error: null });
    const cats = await getCategories(USER_ID);
    expect(cats).toHaveLength(1);
    expect(cats[0].name).toBe("업무");
  });

  it("데이터가 없으면 빈 배열을 반환한다", async () => {
    mockChain({ data: null, error: null });
    const cats = await getCategories(USER_ID);
    expect(cats).toEqual([]);
  });
});

describe("addCategory", () => {
  it("카테고리를 추가하고 반환한다", async () => {
    const added = { id: "c2", name: "개인", color: "#a855f7" };
    mockChain({ data: added, error: null });
    const result = await addCategory({ name: "개인", color: "#a855f7" }, USER_ID);
    expect(result.id).toBe("c2");
  });
});

describe("updateCategory", () => {
  it("카테고리를 수정한다", async () => {
    mockChain({ data: null, error: null });
    await expect(updateCategory("c1", { name: "변경됨" })).resolves.toBeUndefined();
  });
});

describe("deleteCategory", () => {
  it("카테고리와 연결 이벤트를 삭제한다", async () => {
    // deleteCategory calls supabase.from twice (events, categories)
    let callCount = 0;
    mockFrom.mockImplementation(() => {
      callCount++;
      const chain = {
        select: jest.fn().mockReturnThis(),
        insert: jest.fn().mockReturnThis(),
        update: jest.fn().mockReturnThis(),
        delete: jest.fn().mockReturnThis(),
        eq: jest.fn().mockResolvedValue({ data: null, error: null }),
        order: jest.fn().mockResolvedValue({ data: null, error: null }),
        single: jest.fn().mockResolvedValue({ data: null, error: null }),
      };
      return chain;
    });
    await expect(deleteCategory("c1")).resolves.toBeUndefined();
    expect(callCount).toBe(2);
  });
});
