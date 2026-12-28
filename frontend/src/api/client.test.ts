import { beforeEach, expect, test, vi } from "vitest";

import { getJson, send, sendJson } from "./client";

const fetchMock = vi.fn<typeof fetch>();

beforeEach(async () => {
  vi.stubGlobal("localStorage", { getItem: () => null });
  vi.stubGlobal("fetch", fetchMock);
  fetchMock.mockImplementation(() => Promise.resolve(Response.json({ day: 1 })));
  await send("workout", "POST", "/plans"); // Forgets the answers of the test before.
  fetchMock.mockClear();
});

test("the same data is loaded only once", async () => {
  expect(await getJson("workout", "/plans/current")).toEqual({ day: 1 });
  expect(await getJson("workout", "/plans/current")).toEqual({ day: 1 });
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

test.each(["auth", "profile", "workout"] as const)(
  "a change in %s loads the data again",
  async (service) => {
    await getJson("workout", "/plans/current");
    await sendJson(service, "POST", "/change");
    await getJson("workout", "/plans/current");
    expect(fetchMock).toHaveBeenCalledTimes(3);
  },
);

test("speech does not make the data old", async () => {
  await getJson("workout", "/plans/current");
  await send("speech", "POST", "/speech");
  await getJson("workout", "/plans/current");
  expect(fetchMock).toHaveBeenCalledTimes(2);
});

test("an error is not remembered", async () => {
  fetchMock.mockResolvedValueOnce(Response.json({ detail: "Broken" }, { status: 503 }));
  await expect(getJson("workout", "/plans/current")).rejects.toThrow("Broken");
  expect(await getJson("workout", "/plans/current")).toEqual({ day: 1 });
});
