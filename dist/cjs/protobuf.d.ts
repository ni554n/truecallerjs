/**
 * Minimal protobuf wire decoder for the search response messages parsed by
 * the decompiled APK:
 *
 *   e930  oneof { 1: ko40 single_search_result, 2: s27 bulk_search_result }
 *   ko40  { repeated znc contacts = 1; }
 *   s27   { map<string, znc> contacts = 1; }
 *   znc   contact fields 1..33
 */
export interface DecodedPhone {
    id?: string;
    type?: string;
    e164Format?: string;
    nationalFormat?: string;
    countryCode?: string;
    dialingCode?: string;
    numberType?: string;
    carrier?: string;
    telType?: string;
    spamScore?: string;
    spamType?: string;
}
export interface DecodedAddress {
    type?: string;
    street?: string;
    zipCode?: string;
    area?: string;
    city?: string;
    countryCode?: string;
    latitude?: number;
    longitude?: number;
    timeZone?: string;
}
export interface DecodedInternetAddress {
    id?: string;
    service?: string;
    caption?: string;
    type?: string;
}
export interface DecodedSpamInfo {
    spamScore?: number;
    spamType?: string;
    spamCategories?: number[];
    spamVersion?: number;
    numReports?: number;
    numReports60Days?: number;
    numSearches60Days?: number;
    numCalls60Days?: number;
    numCallsAnswered?: number;
    numCallsNotAnswered?: number;
    numMessages60Days?: number;
    spammerType?: string;
}
/** Contact-level sender/fraud scoring (ContactDto.Contact.SenderId, field 27). */
export interface DecodedSenderId {
    spamScore?: number;
    fraudScore?: number;
    isNewSender?: boolean;
    isFraudExcluded?: boolean;
    isValidSpamScore?: boolean;
    batchTimestamp?: number;
}
export interface DecodedSource {
    id?: string;
    url?: string;
    logo?: string;
    caption?: string;
}
export interface DecodedEmployment {
    companyName?: string;
    jobTitle?: string;
    source?: string;
}
export interface DecodedSearchWarning {
    id?: string;
    ruleName?: string;
    ruleId?: string;
    features?: string[];
}
export interface DecodedCommentsStats {
    count?: number;
    timestamp?: number;
    showComments?: boolean;
}
export interface DecodedContact {
    id?: string;
    name?: string;
    transliteratedName?: string;
    altName?: string;
    imId?: string;
    gender?: string;
    about?: string;
    image?: string;
    jobTitle?: string;
    score?: number;
    access?: string;
    companyName?: string;
    phones?: DecodedPhone[];
    addresses?: DecodedAddress[];
    internetAddresses?: DecodedInternetAddress[];
    badges?: string[];
    tags?: string[];
    spamInfo?: DecodedSpamInfo;
    senderId?: DecodedSenderId;
    sources?: DecodedSource[];
    searchWarnings?: DecodedSearchWarning[];
    commentsStats?: DecodedCommentsStats;
    employment?: DecodedEmployment;
    electedTags?: string[];
    nameSource?: number;
    verifiedNameSource?: string;
    cacheTtl?: number;
    manualCallerIdPrompt?: boolean;
    category?: number;
    isFraud?: boolean;
    [key: string]: unknown;
}
/**
 * Decodes a protobuf e930 search response (single or bulk) into contacts.
 */
export declare function decodeSearchResponse(data: unknown): DecodedContact[];
