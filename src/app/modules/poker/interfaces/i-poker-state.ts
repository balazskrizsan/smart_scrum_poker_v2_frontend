import {IUserProfile} from "../../account/interfaces/i-user-profile";
import {IPoker}       from "./i-poker";
import {IVote}     from "./i-vote";
import {IVoteStat} from "./i-vote-stat";
import {ITicket}                from "./i-ticket";
import {IStoryPointConfigParsed} from "./i-story-point-config";

export interface IPokerState
{
    tickets: Array<ITicket>;
    pokerPublicIdFromQueryParams: string;
    poker: IPoker;
    userProfiles: Array<IUserProfile>;
    idsUsersWithSession: Record<string, boolean>;
    ownerIdsUserId: string;
    userVoteStats: Record<number, IVoteStat>;
    activeTicketId: number;
    openedTicketId: number;
    votes: Record<number, Record<string, IUserProfile>>;
    userVotes: Record<number, Record<string, IVote>>;
    initDone: boolean;
    finishedTicketIds: Array<number>;
    storyPointConfig: IStoryPointConfigParsed;
}
