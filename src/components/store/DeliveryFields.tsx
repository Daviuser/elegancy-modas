"use client";

import { useEffect, useRef, useState } from "react";
import { maskCep, maskPhone, states, type CheckoutData } from "@/lib/delivery";

type Key = keyof CheckoutData;
export type FieldErrors = Partial<Record<Key, string>>;
type AddressKey = "street" | "district" | "city" | "uf";
type Props = { errors: FieldErrors; onEdit: (key: Key) => void };

export function DeliveryFields({ errors, onEdit }: Props) {
  const [status, setStatus] = useState("");
  const request = useRef<AbortController | null>(null);
  const filled = useRef(new Map<AddressKey, string>());

  useEffect(() => () => request.current?.abort(), []);

  async function lookup(input: HTMLInputElement) {
    request.current?.abort();
    const form = input.form!;
    const field = (key: AddressKey) => form.elements.namedItem(key) as HTMLInputElement | HTMLSelectElement;
    for (const [key, value] of filled.current) {
      if (field(key).value === value) field(key).value = "";
    }
    filled.current.clear();
    const cep = input.value.replace(/\D/g, "");
    if (cep.length !== 8) return setStatus("");
    const controller = new AbortController();
    request.current = controller;
    setStatus("Consultando o CEP… Você também pode preencher à mão.");
    const timeout = setTimeout(() => controller.abort(), 5000);
    try {
      const response = await fetch("https://viacep.com.br/ws/" + cep + "/json/", {
        signal: controller.signal, referrerPolicy: "no-referrer", credentials: "omit",
      });
      if (!response.ok) throw new Error();
      const data = await response.json();
      if (controller.signal.aborted || !input.isConnected) return;
      if (data.erro) return setStatus("CEP não encontrado. Confira os dígitos ou preencha o endereço manualmente.");
      const values = { street: data.logradouro, district: data.bairro, city: data.localidade, uf: data.uf };
      for (const key of Object.keys(values) as AddressKey[]) {
        const element = field(key);
        const value = values[key];
        if (!element.value && typeof value === "string" && value.trim()) {
          element.value = value.trim();
          filled.current.set(key, element.value);
          onEdit(key);
        }
      }
      setStatus("Confira o endereço e complete os campos que faltam.");
    } catch {
      if (request.current === controller && input.isConnected) setStatus("Consulta indisponível. Preencha o endereço manualmente.");
    } finally {
      clearTimeout(timeout);
    }
  }

  function field(key: Key, label: string, autoComplete: string, maxLength: number, placeholder?: string) {
    const optional = ["email", "reference", "complement"].includes(key);
    const hint = errors[key];
    const common = {
      id: key, name: key, autoComplete, required: !optional,
      "aria-invalid": !!hint, "aria-describedby": hint ? key + "-error" : undefined,
      className: "mt-2 min-h-12 w-full rounded-lg border bg-white/80 px-3 text-base text-ink transition-colors focus:border-sea " +
        (hint ? "border-red-700" : "border-line"),
    };
    function change(element: HTMLInputElement | HTMLSelectElement) {
      onEdit(key);
      filled.current.delete(key as AddressKey);
      if (key === "phone") element.value = maskPhone(element.value);
      if (key === "cep" && element instanceof HTMLInputElement) {
        element.value = maskCep(element.value);
        void lookup(element);
      }
    }
    return (
      <div className="min-w-0">
        <label htmlFor={key} className="block text-sm font-medium">
          {label} {optional && <span className="font-normal text-ink-soft">(opcional)</span>}
        </label>
        {key === "uf" ? (
          <select {...common} defaultValue="" onChange={e => change(e.currentTarget)}>
            <option value="">UF</option>
            {states.map(uf => <option key={uf}>{uf}</option>)}
          </select>
        ) : (
          <input {...common} type={key === "phone" ? "tel" : key === "email" ? "email" : "text"}
            inputMode={key === "cep" ? "numeric" : undefined} maxLength={maxLength}
            placeholder={placeholder} onChange={e => change(e.currentTarget)} />
        )}
        {hint && <p id={key + "-error"} className="mt-1 text-sm text-red-800">{hint}</p>}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <fieldset className="min-w-0 space-y-4">
        <legend className="mb-4 font-display text-3xl">Seus dados</legend>
        {field("customerName", "Nome completo", "name", 80)}
        {field("phone", "WhatsApp com DDD", "tel-national", 24, "(11) 90000-0000")}
        {field("email", "E-mail", "email", 160)}
      </fieldset>
      <fieldset className="min-w-0 space-y-4">
        <legend className="mb-4 font-display text-3xl">Endereço de entrega</legend>
        {field("cep", "CEP", "shipping postal-code", 9, "00000-000")}
        <p role="status" className="text-sm text-ink-soft">{status || "Consulte pelo CEP ou preencha manualmente."}</p>
        {field("street", "Rua ou logradouro", "shipping address-line1", 120)}
        <div className="grid gap-4 sm:grid-cols-[9rem_1fr]">
          {field("number", "Número", "off", 20, "Nº ou S/N")}
          {field("complement", "Complemento", "shipping address-line2", 100)}
        </div>
        {field("district", "Bairro", "shipping address-level3", 80)}
        <div className="grid grid-cols-[minmax(0,1fr)_6rem] gap-3">
          {field("city", "Cidade", "shipping address-level2", 80)}
          {field("uf", "Estado", "shipping address-level1", 2)}
        </div>
        {field("reference", "Ponto de referência", "off", 120)}
      </fieldset>
    </div>
  );
}
