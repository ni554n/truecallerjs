interface Address {
    type?: string;
    street?: string;
    zipCode?: string;
    city?: string;
    area?: string;
    countryCode?: string;
    timeZone?: string;
    latitude?: number;
    longitude?: number;
}
interface InternetAddress {
    id?: string;
    service?: string;
    caption?: string;
    type?: string;
}
interface CountryDetails {
    name: string;
    native: string;
    phone: number[];
    continent: string;
    capital: string;
    currency: string[];
    languages: string[];
    flag: string;
    flagURL: string;
}
interface Data {
    name?: string;
    altName?: string;
    addresses?: Address[];
    internetAddresses?: InternetAddress[];
    [key: string]: unknown;
}
interface SearchData {
    number: string;
    countryCode: string;
    installationId: string;
    type?: string | number;
    domain?: string;
    token?: string;
    /** Number of retries on HTTP 429 rate limits. Defaults to 0. */
    retry?: number;
}
interface BulkSearchOptions {
    /** Comma-separated phone numbers, or an array of them. */
    numbers: string | string[];
    /** Default region for numbers not in international (E.164) format. */
    countryCode: string;
    installationId: string;
    domain?: string;
    token?: string;
    /** Number of retries on HTTP 429 rate limits. Defaults to 0. */
    retry?: number;
}
interface BulkSearchData {
    data: Data[];
}
declare class Format {
    private data;
    constructor(data: BulkSearchData);
    json(): BulkSearchData;
    xml(color?: boolean): string;
    yaml(color?: boolean): string;
    text(color?: boolean, space?: boolean): string;
    getName(): string;
    getAlternateName(): string;
    getAddresses(): Address[];
    getEmailId(): string;
    getCountryDetails(): CountryDetails;
}
/**
 * Searching phone number on truecallerjs
 * @var response => {...}
 * @method response.json(color) JSON response.
 * @method response.xml(color)  XML output.
 * @method response.yaml(color) YAML output.
 * @method response.html(color) HTML output.
 * @method response.text(color,space) JSON response.
 * @method response.getName() => "Sumith Emmadi"
 * @method response.getAlternateName() => "sumith"
 * @method response.getAddresses() => {....}
 * @method response.getEmailId() => sumithemmadi244@gmail.com
 * @method response.getCountryDetails() => {...}
 * @name search
 * @function truecallerjs.search(search_data)
 * @return {Object} It contains details of the phone number
 */
declare function search(searchData: SearchData): Promise<Format>;
/**
 * Bulk search: look up several phone numbers in one request.
 *
 * Call it with an options object:
 *   bulkSearch({ numbers: ["+14155550123", "9912345678"], countryCode: "IN", installationId })
 * or with the original positional form:
 *   bulkSearch("+14155550123,9912345678", "IN", installationId, domain)
 */
declare function bulkSearch(options: BulkSearchOptions): Promise<BulkSearchData>;
declare function bulkSearch(phoneNumbers: string, regionCode: string, installationId: string, domain?: string): Promise<BulkSearchData>;
export { search, bulkSearch, Format };
export type { SearchData, BulkSearchOptions, BulkSearchData, Data, Address, InternetAddress, CountryDetails, };
