import { HttpTypes } from "@medusajs/types"
import Input from "@modules/common/components/input"
import NativeSelect from "@modules/common/components/native-select"

type Country = Pick<NonNullable<HttpTypes.StoreRegion["countries"]>[number], "iso_2" | "display_name">

export default function AddressFields({
  countries = [],
  address,
}: {
  countries?: Country[]
  address?: HttpTypes.StoreCustomerAddress
}) {
  const hasSavedCountry = address?.country_code && countries.some((country) => country.iso_2 === address.country_code)
  const options = hasSavedCountry || !address?.country_code
    ? countries
    : [...countries, { iso_2: address.country_code, display_name: address.country_code.toUpperCase() }]

  return (
    <div className="grid gap-3">
      <div className="account-address-grid">
        <Input label="Ім’я" name="first_name" required autoComplete="given-name" defaultValue={address?.first_name ?? ""} data-testid="first-name-input" />
        <Input label="Прізвище" name="last_name" required autoComplete="family-name" defaultValue={address?.last_name ?? ""} data-testid="last-name-input" />
      </div>
      <Input label="Компанія" name="company" autoComplete="organization" defaultValue={address?.company ?? ""} data-testid="company-input" />
      <Input label="Адреса" name="address_1" required autoComplete="address-line1" defaultValue={address?.address_1 ?? ""} data-testid="address-1-input" />
      <Input label="Квартира, офіс тощо" name="address_2" autoComplete="address-line2" defaultValue={address?.address_2 ?? ""} data-testid="address-2-input" />
      <div className="account-address-grid">
        <Input label="Поштовий індекс" name="postal_code" required autoComplete="postal-code" defaultValue={address?.postal_code ?? ""} data-testid="postal-code-input" />
        <Input label="Місто" name="city" required autoComplete="address-level2" defaultValue={address?.city ?? ""} data-testid="city-input" />
        <Input label="Область" name="province" autoComplete="address-level1" defaultValue={address?.province ?? ""} data-testid="state-input" />
        <NativeSelect
          aria-label="Країна"
          placeholder="Країна"
          name="country_code"
          required
          autoComplete="country"
          defaultValue={address?.country_code || (options.length === 1 ? options[0].iso_2 : undefined)}
          data-testid="country-select"
        >
          {options.map((country) => <option key={country.iso_2} value={country.iso_2}>{country.iso_2 === "ua" ? "Україна" : country.display_name}</option>)}
        </NativeSelect>
      </div>
      <Input label="Телефон" name="phone" type="tel" autoComplete="tel" defaultValue={address?.phone ?? ""} data-testid="phone-input" />
    </div>
  )
}
