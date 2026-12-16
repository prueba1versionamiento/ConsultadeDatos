import { Component, ElementRef, HostListener, inject, ViewChild } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { StyleClassModule } from 'primeng/styleclass';
import { Ripple } from 'primeng/ripple';
import { ButtonModule } from 'primeng/button';
import { BadgeModule } from 'primeng/badge';
import { LayoutService } from '../service/layout.service';
import { ImpresionComponent } from '@cima/util/componentes/impresion/impresion.component';
import { FormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { ConexionCompresionPdfComponent } from '@cima/util/componentes/compresionpdf/componenetes/conexioncompresionpdf.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';

@Component({
    selector: '[app-topbar]',
    standalone: true,
    imports: [RouterModule, CommonModule, StyleClassModule, Ripple, ButtonModule, BadgeModule, ImpresionComponent, FormsModule, InputTextModule, ConexionCompresionPdfComponent],
    template: `
        <div class="layout-topbar-start">
            <a class="layout-topbar-logo" routerLink="/">
                <img id="app-logo" src="assets/images/logo-light.png" alt="Logo compania" style="height: 3.25rem" />
            </a>
            <a #menuButton class="layout-menu-button" (click)="onMenuButtonClick()">
                <i class="pi pi-chevron-right"></i>
            </a>

            <!-- <button class="app-config-button app-config-mobile-button" (click)="toggleConfigSidebar()">
                <i class="pi pi-cog"></i>
            </button> -->

            <div class="app-config-mobile-button !ml-8">
                @if(!verificarSihayTabAbiertas()){
                    <div class="flex !gap-2">
                        <!-- <button class="px-4 py-2 bg-primary-900 rounded shadow-lg z-50" icon="pi-times-circle" (click)="cerrarTabsPorIndice()">
                            Cerrar Tab
                        </button> -->
                        <button class="px-4 py-2 bg-primary-900 rounded shadow-lg z-50" icon="pi-times-circle" (click)="cerrarTodasLasTabs()">
                            Cerrar todo
                        </button>
                    </div>
                }

            </div>
            <!-- <a #mobileMenuButton class="layout-topbar-mobile-button" (click)="onTopbarMenuToggle()">
                <i class="pi pi-ellipsis-v"></i>
            </a> -->

            <div class="f-button-container-user">
                <input class="!w-full" type="checkbox" id="btn-user" />
                <div class="btn-plus" pStyleClass="@next" enterFromClass="hidden" enterActiveClass="animate-scalein" leaveToClass="hidden" leaveActiveClass="animate-fadeout" [hideOnOutsideClick]="true" pRipple
                                class="flex flex-col justify-center text-center">
                    <label for="btn-user" class="icon-user pi pi-users"></label>
                </div>
                <div class="hidden responsive-panel-topbar">
                    <ul class="list-none p-0 m-0">
                        <li class="px-3 py-1">
                            <div class="grid grid-cols-12 gap-1 mb-2">
                                <div class="col-span-5 text-left">
                                    <label class="text-left f-bold">NOMBRE:</label>
                                </div>
                                <div class="col-span-7 text-left">
                                    <label class="text-left-normal">{{
                                        appService.dtoServicios.mradicacion.np
                                        }}</label>
                                </div>
                            </div>
                            <div class="grid grid-cols-12 gap-1 mb-2">
                                <div class="col-span-5 text-left">
                                    <label class="text-left f-bold">SUCURSAL:</label>
                                </div>
                                <div class="col-span-7 text-left">
                                    <label class="">{{
                                        appService.dtoServicios.mradicacion.nsucursal
                                        }}</label>
                                </div>
                            </div>

                            <div class="grid grid-cols-12 gap-1 mb-2">
                                <div class="col-span-5 text-left">
                                    <label class="text-left f-bold">AGENCIA:</label>
                                </div>
                                <div class="col-span-7 text-left">
                                    <label class="">{{
                                        appService.dtoServicios.mradicacion.nagencia
                                        }}</label>
                                </div>
                            </div>

                            <div class="grid grid-cols-12 gap-1 mb-2">
                                <div class="col-span-5 text-left">
                                    <label class="text-left f-bold">FECHA DE TRABAJO:</label>
                                </div>
                                <div class="col-span-7 text-left">
                                    <label>
                                        {{appService.integerToFormatoFecha(parseToNumber(appService.dtoServicios.mradicacion.ftrabajo))}}
                                    </label>
                                </div>
                            </div>

                            <div class="grid grid-cols-12 gap-1 mb-2">
                                <div class="col-span-5 text-left">
                                    <label class="text-left f-bold">FECHA CONTABLE:</label>
                                </div>
                                <div class="col-span-7 text-left">
                                    <label>
                                        {{appService.integerToFormatoFecha(parseToNumber(appService.dtoServicios.mradicacion.fcontable))}}
                                    </label>
                                </div>
                            </div>

                            <div class="grid grid-cols-12 gap-1 mb-2">
                                <div class="col-span-5 text-left">
                                    <label class="text-left f-bold">TIEMPO DE SESIÓN:</label>
                                </div>
                                <div class="col-span-7 text-left">
                                    <label>{{
                                        appService.dtoServicios.mradicacion.ts
                                        }}
                                        (min)</label>
                                </div>
                            </div>
                            <div class="grid grid-cols-12 gap-1 mb-2">
                                <div class="col-span-5 text-left">
                                    <label class="text-left f-bold">DIRECCIÓN IP:</label>
                                </div>
                                <div class="col-span-7 text-left">
                                    <label class="">{{
                                        appService.dtoServicios?.mradicacion?.cterminal
                                        }}</label>
                                </div>
                            </div>
                        </li>
                        <li class="p-3" (click)="appService.cambioPassword($event)">
                            <div class="flex items-center">
                                <div class="flex flex-col ml-3 flex-1">
                                    <div class="flex items-center mb-1">
                                        <i class="pi pi-compass mr-3 text-xl"></i>
                                        <span>Cambiar contraseña</span>
                                    </div>
                                </div>
                            </div>
                        </li>
                        <li class="p-3" (click)="capturaSalir($event)">
                            <div class="flex items-center">
                                <div class="flex flex-col ml-3 flex-1">
                                    <div class="flex items-center mb-1">
                                        <i class="pi pi-power-off mr-3 text-xl"></i>
                                        <span>Salida segura</span>
                                    </div>
                                </div>
                            </div>
                        </li>
                    </ul>
                </div>
            </div>

            <div class="f-button-container">
                <input class="!w-full" type="checkbox" id="btn-plus"/>
                <div class="btn-plus">
                    <label for="btn-plus" class="icon-plus pi pi-plus"></label>
                </div>
                <ul class="items-float h-0">
                    <li class="layout-topbar-item notifications f-top-items">
                        <a class="layout-topbar-action rounded-circle p-0" pRipple>
                            <app-conexion-compression-pdf class="flex justify-center content-center"></app-conexion-compression-pdf>
                        </a>
                    </li>
                    <li class="layout-topbar-item notifications f-top-items">
                        <a class="layout-topbar-action rounded-circle p-0" pRipple>
                            <app-impresion class="flex items-center justify-center"></app-impresion>
                        </a>
                    </li>
                    <li class="pi pi-search !text-4xl" (click)="appService.muestraBusqueda = !appService.muestraBusqueda"></li>
                    <li class="pi pi-envelope !text-4xl" (click)="appService.cargarBuzon($event, null)"></li>
                    <li class="flex justify-center">
                        <a pStyleClass="@next" enterFromClass="hidden" enterActiveClass="animate-scalein" leaveToClass="hidden" leaveActiveClass="animate-fadeout" [hideOnOutsideClick]="true"
                            class="flex flex-col justify-center text-center">
                            <i class="pi pi-table !text-4xl"></i>
                        </a>
                        <div class="hidden responsive-panel-topbar-rol">
                            <div class="flex items-center justify-center text-center" style="box-shadow: 0px 0px 5px #b3b3b3">
                                <div class="grid grid-cols-3 gap-3 m-2">
                                    <div class="grid grid-cols-subgrid col-span-3 gap-1 bg-white shadow-md sticky top-0 z-50 p-2">
                                        <div class="col-span-1">
                                            <label for="nombre">Rol:</label>
                                        </div>
                                        <div class="col-span-2">
                                            <input class="!w-full" type="text" pInputText name="nombre" [(ngModel)]="appService.nbusquedaRol"
                                                (keyup.enter)="appService.filtrarRoles()" mayusculas maxlength="200" autocomplete="off" />
                                        </div>
                                    </div>
                                    <div class="hover-rol-element cursor-pointer" style="display: grid" *ngFor="let item of appService.filtroRoles" (click)="appService.cargarRol(item)">
                                        <div class="card flex flex-col items-center justify-center py-3 shadow-lg" [ngClass]="{
                                                'f-dash-selected':
                                                    appService.crol === item.value,
                                                'f-dash-no-selected':
                                                    appService.crol !== item.value
                                            }">
                                            <a class="flex flex-col text-color" pRipple>
                                                <i class="material-icons fs-xlarge" *ngIf="!item.icon">view_module</i>
                                                <i class="material-icons-round fs-xxlarge" *ngIf="item.icon" style="color: {{ item.color }};">{{ item.icon }}</i>
                                                <span class="fs-small leading-tight break-words text-wrap" *ngIf="!item.icon">{{ item.label }}</span>
                                                <span class="fs-small leading-tight break-words text-wrap" *ngIf="item.icon" style="color: {{ item.color }};">{{
                                                    item.label }}</span>
                                            </a>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </li>
                </ul>
            </div>

        </div>

        <div class="layout-topbar-end">
            <div class="layout-topbar-actions-start">
                @if(!verificarSihayTabAbiertas()){
                    <div class="flex !gap-2">
                        <button class="px-4 py-2 bg-primary-900 rounded shadow-lg z-50" icon="pi-times-circle" (click)="cerrarTabsPorIndice()">
                            Cerrar Tab (Ctrl + E)
                        </button>
                        <button class="px-4 py-2 bg-primary-900 rounded shadow-lg z-50" icon="pi-times-circle" (click)="cerrarTodasLasTabs()">
                            Cerrar todo
                        </button>
                    </div>
                }

            </div>
            <div class="layout-topbar-actions-end">
                <ul class="layout-topbar-items">
                    <li class="flex flex-col items-center justify-center text-center w-28">
                        <span *ngIf="appService.dtoServicios.mradicacion != null" class="pointer"
                            class="bg-gray-800 rounded-3xl w-full">{{appService.integerToFormatoFecha(appService.dtoServicios?.mradicacion?.ftrabajo)}}</span>
                    </li>
                    <li class="layout-topbar-search ml-3 mr-3">
                        <a class="flex flex-col justify-center text-center p-0">
                            <app-conexion-compression-pdf></app-conexion-compression-pdf>
                            <span>Compr.PDF</span>
                        </a>
                    </li>
                    <li class="layout-topbar-search ml-3 mr-3">
                        <a class="flex flex-col justify-center text-center p-0">
                            <app-impresion></app-impresion>
                            <span>Impresora</span>
                        </a>
                    </li>
                    <li class="layout-topbar-search">
                        <a pRipple (click)="appService.muestraBusqueda =! appService.muestraBusqueda" class="flex flex-col items-center justify-center text-center">
                            <i class="pi pi-search text-4xl"></i>
                            <span class="mt-2">Buscar</span>
                        </a>
                    </li>
                    <li class="layout-topbar-search">
                        <a pRipple (click)="layoutService.cargarBuzon($event)" class="flex flex-col justify-center text-center">
                            <i class="pi pi-envelope text-4xl"></i>
                            <span class="mt-2">Buzón</span>
                        </a>
                    </li>
                    <!-- <li>
                        <button class="app-config-button" (click)="toggleConfigSidebar()">
                            <i class="pi pi-cog"></i>
                        </button>
                    </li> -->
                    <li>
                        <a pStyleClass="@next" enterFromClass="hidden" enterActiveClass="animate-scalein" leaveToClass="hidden" leaveActiveClass="animate-fadeout" [hideOnOutsideClick]="true"
                            class="flex flex-col justify-center text-center">
                            <i class="pi pi-table !align-middle"></i>
                            <span class="mt-2">Roles</span>
                        </a>
                        <div class="hidden responsive-panel-topbar-rol">
                            <div class="items-center justify-center text-center" style="box-shadow: 0px 0px 5px #b3b3b3">
                                <div class="grid grid-cols-3 gap-3 m-2">
                                    <div class="grid grid-cols-subgrid col-span-3 gap-1 bg-white shadow-md sticky top-0 z-50 p-2">
                                        <div class="col-span-1 flex-wrap content-center">
                                            <label for="nombre">Buscar Rol:</label>
                                        </div>
                                        <div class="col-span-2">
                                            <input class="!w-full" type="text" pInputText name="nombre" [(ngModel)]="appService.nbusquedaRol"
                                                (keyup.enter)="appService.filtrarRoles()" mayusculas maxlength="200" autocomplete="off" />
                                        </div>
                                    </div>

                                    <div class="hover-rol-element cursor-pointer " style="display: grid" *ngFor="let item of appService.filtroRoles" (click)="appService.cargarRol(item)">
                                        <div class="card flex flex-col items-center justify-center p-0 py-3 shadow-lg" [ngClass]="{
                                            'f-dash-selected':
                                                appService.crol === item.value,
                                            'f-dash-no-selected':
                                                appService.crol !== item.value}">
                                            <a class="flex  flex-col text-color" pRipple>
                                                <i class="material-icons fs-xlarge" *ngIf="!item.icon">view_module</i>
                                                <i class="material-icons-round fs-xxlarge" *ngIf="item.icon" style="color: {{ item.color }};">{{ item.icon }}</i>

                                                <span class="fs-small leading-tight break-words text-wrap" *ngIf="!item.icon">{{ item.label }}</span>
                                                <span class="fs-small leading-tight break-words text-wrap" *ngIf="item.icon" style="color: {{ item.color }};">{{
                                                    item.label }}</span>
                                            </a>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </li>
                    <li class="ml-3">
                        <a pStyleClass="@next" enterFromClass="hidden" enterActiveClass="animate-scalein" leaveToClass="hidden" leaveActiveClass="animate-fadeout" [hideOnOutsideClick]="true"
                            class="flex flex-col justify-center text-center">
                            <span class="text-base font-medium truncate max-w-[80px]">{{
                                appService.dtoServicios.mradicacion != null
                                ? appService?.dtoServicios?.mradicacion?.nsucursal
                                : ""
                                }}</span>
                            <div class="flex justify-center items-center">
                                <i class="pi pi-user !text-xl"></i>
                            </div>
                            <span class="text-base font-medium truncate max-w-[80px]">{{
                                appService.dtoServicios.mradicacion != null
                                ? appService?.dtoServicios?.mradicacion?.cusuario
                                : ""
                            }}</span>
                        </a>
                        <div class="hidden responsive-panel-topbar">
                            <ul class="list-none p-0 m-0">
                                <li class="px-3 py-1">
                                    <div class="grid grid-cols-12 gap-1 mb-2">
                                        <div class="col-span-5 text-left">
                                            <label class="text-left f-bold">NOMBRE:</label>
                                        </div>
                                        <div class="col-span-7 text-left">
                                            <label class="text-left-normal">{{
                                                appService?.dtoServicios?.mradicacion?.np
                                                }}</label>
                                        </div>
                                    </div>
                                    <div class="grid grid-cols-12 gap-1 mb-2">
                                        <div class="col-span-5 text-left">
                                            <label class="text-left f-bold">SUCURSAL:</label>
                                        </div>
                                        <div class="col-span-7 text-left">
                                            <label class="">{{
                                                appService?.dtoServicios?.mradicacion?.nsucursal
                                                }}</label>
                                        </div>
                                    </div>

                                    <div class="grid grid-cols-12 gap-1 mb-2">
                                        <div class="col-span-5 text-left">
                                            <label class="text-left f-bold">AGENCIA:</label>
                                        </div>
                                        <div class="col-span-7 text-left">
                                            <label class="">{{
                                                appService?.dtoServicios?.mradicacion?.nagencia
                                                }}</label>
                                        </div>
                                    </div>

                                    <div class="grid grid-cols-12 gap-1 mb-2">
                                        <div class="col-span-5 text-left">
                                            <label class="text-left f-bold">FECHA DE TRABAJO:</label>
                                        </div>
                                        <div class="col-span-7 text-left">
                                            <label>
                                                {{appService.integerToFormatoFecha(parseToNumber(appService?.dtoServicios?.mradicacion?.ftrabajo))}}
                                            </label>
                                        </div>
                                    </div>

                                    <div class="grid grid-cols-12 gap-1 mb-2">
                                        <div class="col-span-5 text-left">
                                            <label class="text-left f-bold">FECHA CONTABLE:</label>
                                        </div>
                                        <div class="col-span-7 text-left">
                                            <label>
                                                {{appService.integerToFormatoFecha(parseToNumber(appService?.dtoServicios?.mradicacion?.fcontable))}}
                                            </label>
                                        </div>
                                    </div>

                                    <div class="grid grid-cols-12 gap-1 mb-2">
                                        <div class="col-span-5 text-left">
                                            <label class="text-left f-bold">TIEMPO DE SESIÓN:</label>
                                        </div>
                                        <div class="col-span-7 text-left">
                                            <label>{{
                                                appService?.dtoServicios?.mradicacion?.ts
                                                }}
                                                (min)</label>
                                        </div>
                                    </div>
                                    <div class="grid grid-cols-12 gap-1 mb-2">
                                        <div class="col-span-5 text-left">
                                            <label class="text-left f-bold">DIRECCIÓN IP:</label>
                                        </div>
                                        <div class="col-span-7 text-left">
                                            <label class="">{{
                                                appService.dtoServicios?.mradicacion?.cterminal
                                                }}</label>
                                        </div>
                                    </div>
                                </li>
                                <li class="p-3" (click)="appService.cambioPassword($event)">
                                    <div class="flex items-center">
                                        <div class="flex flex-col ml-3 flex-1">
                                            <div class="flex items-center mb-1">
                                                <i class="pi pi-compass mr-3 text-xl"></i>
                                                <span>Cambiar contraseña</span>
                                            </div>
                                        </div>
                                    </div>
                                </li>
                                <li class="p-3" (click)="capturaSalir($event)">
                                    <div class="flex items-center">
                                        <div class="flex flex-col ml-3 flex-1">
                                            <div class="flex items-center mb-1">
                                                <i class="pi pi-power-off mr-3 text-xl"></i>
                                                <span>Salida segura</span>
                                            </div>
                                        </div>
                                    </div>
                                </li>
                            </ul>
                        </div>
                    </li>
                </ul>
            </div>
        </div>
    `,
    host: {
        class: 'layout-topbar'
    },
    styleUrls: ['./app.topbar.scss'],
})
export class AppTopbar {
    layoutService = inject(LayoutService);
    appService: AppService = inject(AppService);

    @ViewChild('searchInput') searchInput!: ElementRef<HTMLInputElement>;

    @ViewChild('menuButton') menuButton!: ElementRef<HTMLButtonElement>;

    @ViewChild('mobileMenuButton') mobileMenuButton!: ElementRef<HTMLButtonElement>;

    @HostListener('window:keydown', ['$event'])
    handleKeyDown(event: KeyboardEvent) {
        if (event.ctrlKey && event.key.toLowerCase() === 'e') {
            event.preventDefault();
            this.cerrarTabsPorIndice();
        }
    }

    onMenuButtonClick() {
        this.layoutService.onMenuToggle();
    }

    onRightMenuButtonClick() {
        this.layoutService.openRightMenu();
    }

    toggleConfigSidebar() {
        let layoutState = this.layoutService.layoutState();

        if (this.layoutService.isSidebarActive()) {
            layoutState.overlayMenuActive = false;
            layoutState.overlaySubmenuActive = false;
            layoutState.staticMenuMobileActive = false;
            layoutState.menuHoverActive = false;
            layoutState.configSidebarVisible = false;
        }
        layoutState.configSidebarVisible = !layoutState.configSidebarVisible;
        this.layoutService.layoutState.set({ ...layoutState });
    }

    focusSearchInput() {
        setTimeout(() => {
            this.searchInput.nativeElement.focus();
        }, 150);
    }

    onTopbarMenuToggle() {
        this.layoutService.layoutState.update((val) => ({ ...val, topbarMenuActive: !val.topbarMenuActive }));
    }

    async capturaSalir(event: any) {

        const respuesta = await this.appService.dtoServicios.logout(true);
        if (respuesta) {
            this.appService.cerrarTabs();
            this.appService.login = false;
        }
    }

    parseToNumber(value: string): number {
        return Number(value);
    }


    //Metodo que verifica si hay una tab abierta para poder cerrarla
    verificarSihayTabAbiertas(): boolean {
        return Object.keys(this.appService.tabs).length === 0;
    }

    //Metodo que cierra por un indice
    cerrarTabsPorIndice() {
        const indice = this.appService.tabIndex();
        this.appService.accionCierraTab({ index: indice });
    }

    cerrarTodasLasTabs() {
        this.appService.cerrarTodasTabs();
    }

}
