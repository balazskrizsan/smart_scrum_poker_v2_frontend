import {
    Component,
    OnDestroy,
    OnInit
}                              from '@angular/core';
import {ChangeDetectorRef}     from '@angular/core';
import {Title}                 from "@angular/platform-browser";
import {CommonModule}          from "@angular/common";
import {RxStompService}        from "../../commons/services/rx-stomp-service";
import {SocketDestination}     from "../../commons/enums/socket-destination";
import {ISubscriptionListener} from "../interfaces/i-subscription-listener";
import {IConfigListResponse}   from "../interfaces/i-config-list-response";
import {IConfigDeleteResponse} from "../interfaces/i-config-delete-response";
import {IStoryPointConfig}     from "../interfaces/i-story-point-config";
import {LoggingService}        from "../../../services/logging.service";
import {LoggingGroup}          from "../../../services/enums/logging-group";
import {UrlService}            from "../../commons/services/url-service";
import {Router}                from "@angular/router";

@Component(
  {
      templateUrl: '../views/my-configs.html',
      standalone:  true,
      imports:     [CommonModule],
      styleUrls:   [],
  }
)
export class MyConfigsActionComponent implements OnDestroy, OnInit
{
    public pageTitle = 'My Poker Configs - Smart Scrum Poker';
    protected configs: IStoryPointConfig[] = [];
    private log = new LoggingService().setGroups(LoggingGroup.POKER);
    private configListListener: ISubscriptionListener<IConfigListResponse>;
    private configDeleteListener: ISubscriptionListener<IConfigDeleteResponse>;

    public constructor(
      private rxStompService: RxStompService,
      private titleService: Title,
      private cdr: ChangeDetectorRef,
      private router: Router
    )
    {
        this.configListListener = this.rxStompService
          .getSubscription<IConfigListResponse>('/user/queue/reply', SocketDestination.RECEIVE_POKER_CONFIG_LIST_OWN);
        this.configListListener.$subscription = this.configListListener.observable.subscribe(
          (body) =>
          {
              this.configs = body.data.configs;
              this.cdr.detectChanges();
          }
        );

        this.configDeleteListener = this.rxStompService
          .getSubscription<IConfigDeleteResponse>('/user/queue/reply', SocketDestination.RECEIVE_POKER_CONFIG_DELETE);
        this.configDeleteListener.$subscription = this.configDeleteListener.observable.subscribe(
          (body) =>
          {
              this.configs = this.configs.filter(config => config.id != body.data.deletedConfigId);
              this.cdr.detectChanges();
          }
        );

        this.rxStompService.publish(SocketDestination.SEND_POKER_CONFIG_LIST_OWN, {});
    }

    ngOnInit(): void
    {
        this.titleService.setTitle(this.pageTitle);
    }

    ngOnDestroy(): void
    {
        this.rxStompService.unsubscribe(this.configListListener);
        this.rxStompService.unsubscribe(this.configDeleteListener);
    }

    protected onEdit(config: IStoryPointConfig): void
    {
        this.router.navigate([UrlService.getPokerConfigEdit(config.id)]);
    }

    protected onDelete(config: IStoryPointConfig): void
    {
        this.log.info("Delete config", config);
        this.rxStompService.publish(SocketDestination.SEND_POKER_CONFIG_DELETE, {configId: config.id});
    }
}
