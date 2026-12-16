import { Component, computed, inject, OnDestroy, Renderer2, ViewChild } from '@angular/core';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { filter, Subscription } from 'rxjs';
import { AppTopbar } from './app.topbar';
import { AppFooter } from './app.footer';
import { AppConfigurator } from './app.configurator';
import { AppSidebar } from './app.sidebar';
import { MessageService } from 'primeng/api';
import { TabsModule } from 'primeng/tabs';
import { LayoutService } from '../service/layout.service';
import { ToastModule } from 'primeng/toast';
import { CommonModule } from '@angular/common';
import { BadgeModule } from 'primeng/badge';
import { ButtonModule } from 'primeng/button';
import { AlertComponent } from '@cima/util/componentes/alert/alert.component';
import { AlertTabComponent } from '@cima/util/componentes/alerttabs/alertTab.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';

@Component({
    selector: 'app-layout',
    standalone: true,
    imports: [CommonModule, AppTopbar, AppSidebar, RouterModule, AppFooter, AppConfigurator, ToastModule, AlertComponent, AlertTabComponent, TabsModule, BadgeModule, ButtonModule],
    template: `
        <div class="layout-container" [ngClass]="containerClass()">
            <div app-topbar></div>
            <div app-sidebar></div>
            <div class="layout-content-wrapper">
                <div class="layout-content">
                    @if(appService.isMultiTab){
                        <div style="max-h-[90px] overflow-auto">
                            <app-alert> </app-alert>
                        </div>
                        <p-tabs [value]="appService.tabIndex()">
                            <p-tablist>
                                <ng-template #previcon>
                                    <i class="pi pi-minus"></i>
                                </ng-template>
                                @if(appService.tabs['tab1'] ){
                                <p-tab [value]="0" (click)="accionCambiaTab(0)" class="tabs-app-item 1">
                                    <div class="flex items-center gap-2">
                                        <i class="{{ appService.tabs['tab1'] ? (appService.tabs['tab1']['esbpm'] ? 'fa fa-cogs' : 'fa fa-tag') : '' }}"></i>
                                        <span class="p-tabview-title">
                                            {{ appService.tabs['tab1'] ? appService.tabs['tab1'].titulo : 'Tab1' }}
                                        </span>
                                    </div>
                                    <p-button icon="pi pi-times" [rounded]="true" [text]="true" class="!p-0 !m-0 flex justify-end z-10" (click)="cerrarTabsPorIndice(0)"/>
                                </p-tab>
                                }
                                @if(appService.tabs['tab2'] ){
                                <p-tab [value]="1" (click)="accionCambiaTab(1)" class="tabs-app-item 2">
                                    <i class="{{appService.tabs['tab2'] ? (appService.tabs['tab2']['esbpm'] ? 'fa fa-cogs':'fa fa-tag'):''}}"></i>
                                    <span class="p-tabview-title">{{appService.tabs['tab2'] ? appService.tabs['tab2'].titulo:'Tab2'}}</span>
                                    <p-button icon="pi pi-times" [rounded]="true" [text]="true" class="!p-0 !m-0 flex justify-end z-10" (click)="cerrarTabsPorIndice(1)"/>
                                </p-tab>
                                }
                                @if(appService.tabs['tab3'] ){
                                <p-tab [value]="2" (click)="accionCambiaTab(2)" class="tabs-app-item 3">
                                    <i class="{{appService.tabs['tab3'] ? (appService.tabs['tab3']['esbpm'] ? 'fa fa-cogs':'fa fa-tag'):''}}"></i>
                                    <span class="p-tabview-title">{{appService.tabs['tab3'] ? appService.tabs['tab3'].titulo:'Tab3'}}</span>
                                    <p-button icon="pi pi-times" [rounded]="true" [text]="true" class="!p-0 !m-0 flex justify-end z-10" (onClick)="cerrarTabsPorIndice(2)"/>
                                </p-tab>
                                }
                                @if(appService.tabs['tab4'] ){
                                <p-tab [value]="3" (click)="accionCambiaTab(3)" class="tabs-app-item 4">
                                    <i class="{{appService.tabs['tab4'] ? (appService.tabs['tab4']['esbpm'] ? 'fa fa-cogs':'fa fa-tag'):''}}"></i>
                                    <span class="p-tabview-title">{{appService.tabs['tab4'] ? appService.tabs['tab4'].titulo:'Tab4'}}</span>
                                    <p-button icon="pi pi-times" [rounded]="true" [text]="true" class="!p-0 !m-0 flex justify-end z-10" (onClick)="cerrarTabsPorIndice(3)"/>
                                </p-tab>
                                }
                                @if(appService.tabs['tab5'] ){
                                <p-tab [value]="4" (click)="accionCambiaTab(4)" class="tabs-app-item 5">
                                    <i class="{{appService.tabs['tab5'] ? (appService.tabs['tab5']['esbpm'] ? 'fa fa-cogs':'fa fa-tag'):''}}"></i>
                                    <span class="p-tabview-title">{{appService.tabs['tab5'] ? appService.tabs['tab5'].titulo:'Tab5'}}</span>
                                    <p-button icon="pi pi-times" [rounded]="true" [text]="true" class="!p-0 !m-0 flex justify-end z-10" (onClick)="cerrarTabsPorIndice(4)"/>
                                </p-tab>
                                }
                                @if(appService.tabs['tab6'] ){
                                <p-tab [value]="5" (click)="accionCambiaTab(5)" class="tabs-app-item 6">
                                    <i class="{{appService.tabs['tab6'] ? (appService.tabs['tab6']['esbpm'] ? 'fa fa-cogs':'fa fa-tag'):''}}"></i>
                                    <span class="p-tabview-title">{{appService.tabs['tab6'] ? appService.tabs['tab6'].titulo:'Tab6'}}</span>
                                    <p-button icon="pi pi-times" [rounded]="true" [text]="true" class="!p-0 !m-0 flex justify-end z-10" (onClick)="cerrarTabsPorIndice(5)"/>
                                </p-tab>
                                }
                                @if(appService.tabs['tab7'] ){
                                <p-tab [value]="6" (click)="accionCambiaTab(6)" class="tabs-app-item 7">
                                    <i class="{{appService.tabs['tab7'] ? (appService.tabs['tab7']['esbpm'] ? 'fa fa-cogs':'fa fa-tag'):''}}"></i>
                                    <span class="p-tabview-title">{{appService.tabs['tab7'] ? appService.tabs['tab7'].titulo:'Tab7'}}</span>
                                    <p-button icon="pi pi-times" [rounded]="true" [text]="true" class="!p-0 !m-0 flex justify-end z-10" (onClick)="cerrarTabsPorIndice(6)"/>
                                </p-tab>
                                }
                                @if(appService.tabs['tab8'] ){
                                <p-tab [value]="7" (click)="accionCambiaTab(7)" class="tabs-app-item 8">
                                    <i class="{{appService.tabs['tab8'] ? (appService.tabs['tab8']['esbpm'] ? 'fa fa-cogs':'fa fa-tag'):''}}"></i>
                                    <span class="p-tabview-title">{{appService.tabs['tab8'] ? appService.tabs['tab8'].titulo:'Tab8'}}</span>
                                    <p-button icon="pi pi-times" [rounded]="true" [text]="true" class="!p-0 !m-0 flex justify-end z-10" (onClick)="cerrarTabsPorIndice(7)"/>
                                </p-tab>
                                }
                                <ng-template #nexticon>
                                    <i class="pi pi-plus"></i>
                                </ng-template>
                            </p-tablist>
                            <p-tabpanels>
                                @if(appService?.tabs['tab1']){
                                    <p-tabpanel [value]="0" class="h-full">
                                        <h6 class="f-titulo pb-0">{{appService.tabs['tab1'] ? appService.tabs['tab1'].breadcrumb:''}}</h6>
                                        <div class="max-h-[90px] overflow-auto">
                                            <app-alert-tab tabid="tab1"> </app-alert-tab>
                                        </div>
                                        <div class="h-[calc(100vh-19rem)] overflow-y-auto col-span-12 ">
                                            <router-outlet class="f-router-outlet" name="tab1"></router-outlet>
                                        </div>
                                    </p-tabpanel>
                                }

                                @if(appService?.tabs['tab2']){
                                    <p-tabpanel [value]="1" class="h-full">
                                        <h6 class="f-titulo pb-0">{{appService.tabs['tab2'] ? appService.tabs['tab2'].breadcrumb:''}}</h6>
                                        <div class="max-h-[90px] overflow-auto">
                                            <app-alert-tab tabid="tab2"> </app-alert-tab>
                                        </div>
                                        <div class="h-[calc(100vh-19rem)] overflow-y-auto col-span-12 ">
                                            <router-outlet class="f-router-outlet" name="tab2"></router-outlet>
                                        </div>
                                    </p-tabpanel>
                                }

                                @if(appService?.tabs['tab3']){
                                    <p-tabpanel [value]="2" class="h-full">
                                        <h6 class="f-titulo pb-0">{{appService.tabs['tab3'] ? appService.tabs['tab3'].breadcrumb:''}}</h6>
                                        <div class="max-h-[90px] overflow-auto">
                                            <app-alert-tab tabid="tab3"> </app-alert-tab>
                                        </div>
                                        <div class="h-[calc(100vh-19rem)] overflow-y-auto col-span-12 ">
                                            <router-outlet class="f-router-outlet" name="tab3"></router-outlet>
                                        </div>
                                    </p-tabpanel>
                                }

                                @if(appService?.tabs['tab4']){
                                    <p-tabpanel [value]="3" class="h-full">
                                        <h6 class="f-titulo pb-0">{{appService.tabs['tab4'] ? appService.tabs['tab4'].breadcrumb:''}}</h6>
                                        <div class="max-h-[90px] overflow-auto">
                                            <app-alert-tab tabid="tab4"> </app-alert-tab>
                                        </div>
                                        <div class="h-[calc(100vh-19rem)] overflow-y-auto col-span-12 ">
                                            <router-outlet class="f-router-outlet" name="tab4"></router-outlet>
                                        </div>
                                    </p-tabpanel>
                                }

                                @if(appService?.tabs['tab5']){
                                    <p-tabpanel [value]="4" class="h-full">
                                        <h6 class="f-titulo pb-0">{{appService.tabs['tab5'] ? appService.tabs['tab5'].breadcrumb:''}}</h6>
                                        <div class="max-h-[90px] overflow-auto">
                                            <app-alert-tab tabid="tab5"> </app-alert-tab>
                                        </div>
                                        <div class="h-[calc(100vh-19rem)] overflow-y-auto col-span-12 ">
                                            <router-outlet class="f-router-outlet" name="tab5"></router-outlet>
                                        </div>
                                    </p-tabpanel>
                                }

                                @if(appService?.tabs['tab6']){
                                    <p-tabpanel [value]="5" class="h-full">
                                        <h6 class="f-titulo pb-0">{{appService.tabs['tab6'] ? appService.tabs['tab6'].breadcrumb:''}}</h6>
                                        <div class="max-h-[90px] overflow-auto">
                                            <app-alert-tab tabid="tab6"> </app-alert-tab>
                                        </div>
                                        <div class="h-[calc(100vh-19rem)] overflow-y-auto col-span-12 ">
                                            <router-outlet class="f-router-outlet" name="tab6"></router-outlet>
                                        </div>
                                    </p-tabpanel>
                                }

                                @if(appService?.tabs['tab7']){
                                    <p-tabpanel [value]="6" class="h-full">
                                        <h6 class="f-titulo pb-0">{{appService.tabs['tab7'] ? appService.tabs['tab7'].breadcrumb:''}}</h6>
                                        <div class="max-h-[90px] overflow-auto">
                                            <app-alert-tab tabid="tab7"> </app-alert-tab>
                                        </div>
                                        <div class="h-[calc(100vh-19rem)] overflow-y-auto col-span-12 ">
                                            <router-outlet class="f-router-outlet" name="tab7"></router-outlet>
                                        </div>
                                    </p-tabpanel>
                                }

                                @if(appService?.tabs['tab8']){
                                    <p-tabpanel [value]="7" class="h-full">
                                        <h6 class="f-titulo pb-0">{{appService.tabs['tab8'] ? appService.tabs['tab8'].breadcrumb:''}}</h6>
                                        <div class="max-h-[90px] overflow-auto">
                                            <app-alert-tab tabid="tab8"> </app-alert-tab>
                                        </div>
                                        <div class="h-[calc(100vh-19rem)] overflow-y-auto col-span-12 ">
                                            <router-outlet class="f-router-outlet" name="tab8"></router-outlet>
                                        </div>
                                    </p-tabpanel>
                                }

                            </p-tabpanels>
                        </p-tabs>
                    }@else {
                        <div class="grid">
                            <h6 class="f-titulo col-span-12 mb-4">{{appService.titulopagina}}</h6>
                        </div>
                        <div class="max-h-[90px] overflow-auto">
                            <app-alert> </app-alert>
                        </div>
                        <router-outlet></router-outlet>
                    }
                </div>
                <div app-footer></div>
            </div>
        </div>
        <app-configurator />
        <p-toast />
    `,
    providers: [MessageService],
    styles: ``
})
export class AppLayout implements OnDestroy {
    overlayMenuOpenSubscription: Subscription;

    menuOutsideClickListener: any;

    menuScrollListener: any;

    @ViewChild(AppSidebar) appSidebar!: AppSidebar;

    @ViewChild(AppTopbar) appTopbar!: AppTopbar;

    appService: AppService = inject(AppService);

    constructor(
        public layoutService: LayoutService,
        public renderer: Renderer2,
        public router: Router
    ) {
        this.overlayMenuOpenSubscription = this.layoutService.overlayOpen$.subscribe(() => {
            if (!this.menuOutsideClickListener) {
                this.menuOutsideClickListener = this.renderer.listen('document', 'click', (event) => {
                    const isOutsideClicked = !(
                        this.appSidebar.appMenu.el.nativeElement.isSameNode(event.target) ||
                        this.appSidebar.appMenu.el.nativeElement.contains(event.target) ||
                        this.appTopbar.menuButton.nativeElement.isSameNode(event.target) ||
                        this.appTopbar.menuButton.nativeElement.contains(event.target)
                    );
                    if (isOutsideClicked) {
                        this.hideMenu();
                    }
                });
            }

            if ((this.layoutService.isSlim() || this.layoutService.isSlimPlus()) && !this.menuScrollListener) {
                this.menuScrollListener = this.renderer.listen(this.appSidebar.appMenu.menuContainer.nativeElement, 'scroll', (event) => {
                    if (this.layoutService.isDesktop()) {
                        this.hideMenu();
                    }
                });
            }

            if (this.layoutService.layoutState().staticMenuMobileActive) {
                this.blockBodyScroll();
            }
        });

        // effect(() => {
        //     console.log(`The current count is: ${this.appService.tabIndex()}`);
        // });

        //Se comenta esta linea por que reinicia el menu
        // this.router.events.pipe(filter((event) => event instanceof NavigationEnd)).subscribe(() => {
        //     this.hideMenu();
        // });

        //Logica Zima
        if (localStorage.getItem("logueo") != undefined) {
            let reload = 0;

            if (localStorage.getItem("cantidadReloadPag") != undefined)
                reload = reload + 1;
            localStorage.setItem('cantidadReloadPag', reload.toString());
            if (reload >= 1)
                this.layoutService.cargarDatosAcceso();
        } else {
            this.layoutService.cargarDatosAcceso();
        }
    }

    blockBodyScroll(): void {
        if (document.body.classList) {
            document.body.classList.add('blocked-scroll');
        } else {
            document.body.className += ' blocked-scroll';
        }
    }

    unblockBodyScroll(): void {
        if (document.body.classList) {
            document.body.classList.remove('blocked-scroll');
        } else {
            document.body.className = document.body.className.replace(new RegExp('(^|\\b)' + 'blocked-scroll'.split(' ').join('|') + '(\\b|$)', 'gi'), ' ');
        }
    }

    hideMenu() {
        this.layoutService.layoutState.update((prev) => ({ ...prev, overlayMenuActive: false, staticMenuMobileActive: false, menuHoverActive: false }));
        this.layoutService.reset();
        if (this.menuOutsideClickListener) {
            this.menuOutsideClickListener();
            this.menuOutsideClickListener = null;
        }

        if (this.menuScrollListener) {
            this.menuScrollListener();
            this.menuScrollListener = null;
        }

        this.unblockBodyScroll();
    }

    containerClass = computed(() => {
        const layoutConfig = this.layoutService.layoutConfig();
        const layoutState = this.layoutService.layoutState();

        return {
            'layout-overlay': layoutConfig.menuMode === 'overlay',
            'layout-static': layoutConfig.menuMode === 'static',
            'layout-slim': layoutConfig.menuMode === 'slim',
            'layout-slim-plus': layoutConfig.menuMode === 'slim-plus',
            'layout-horizontal': layoutConfig.menuMode === 'horizontal',
            'layout-reveal': layoutConfig.menuMode === 'reveal',
            'layout-drawer': layoutConfig.menuMode === 'drawer',
            'layout-sidebar-dark': layoutConfig.darkTheme,
            'layout-static-inactive': layoutState.staticMenuDesktopInactive && layoutConfig.menuMode === 'static',
            'layout-overlay-active': layoutState.overlayMenuActive,
            'layout-mobile-active': layoutState.staticMenuMobileActive,
            'layout-topbar-menu-active': layoutState.topbarMenuActive,
            'layout-menu-profile-active': layoutState.rightMenuActive,
            'layout-sidebar-active': layoutState.sidebarActive,
            'layout-sidebar-anchored': layoutState.anchored,
            [`layout-topbar-${layoutConfig.topbarTheme}`]: true,
            [`layout-menu-${layoutConfig.menuTheme}`]: true,
            [`layout-menu-profile-${layoutConfig.menuProfilePosition}`]: true
        };
    });

    ngOnDestroy() {
        if (this.overlayMenuOpenSubscription) {
            this.overlayMenuOpenSubscription.unsubscribe();
        }

        if (this.menuOutsideClickListener) {
            this.menuOutsideClickListener();
        }
    }


    accionCambiaTab(indice: number) {
        this.appService.tabIndex.set(indice);
        this.appService.accionCambiaTab({ index: indice });
    }

    cerrarTabsPorIndice(indice: number) {
        this.appService.accionCierraTab({ index: indice });
    }

}
