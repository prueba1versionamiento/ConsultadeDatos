import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovBancosComponent } from '../../../../tesoreria/lov/bancos/componentes/lov.bancos.component';
import { LovIdifiComponent } from '../../../lov/idifi/componentes/lovidifi.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { ToggleButtonModule } from 'primeng/togglebutton';

export interface LovSelectedI<T> {
    registro: T;
}

export interface LovBancoI {
    idreg: number;
    actualizar: boolean;
    mdatos: Object;
    esnuevo: boolean;
    pk: number;
    esbanco: boolean;
    optlock: number;
    nombre: string;
    activo: boolean;
}

@Component({
    selector: 'app-banco-banred',
    templateUrl: 'bancoBanred.html',
    standalone: true,
    imports: [SharedModule, LovBancosComponent, ToggleButtonModule, LovIdifiComponent],
})
export class BancoBanredComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovBancosComponent, { static: false })
    public lovBancosComp: LovBancosComponent;

    @ViewChild(LovIdifiComponent, { static: false })
    public lovIdifiComp: LovIdifiComponent;

    ismostrarIdifi: boolean;
    lidifi: any[] = [];

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TcajBancoBanred', 'ENTIDADPAGODIRECTO', false, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.consultar();
        this.consultaCtlIdifi();
    }

    ngAfterViewInit() {

    }

    consultaCtlIdifi() {
        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'LOVIDIFIOCTUPUS';
        this.ismostrarIdifi = true;
        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod === 'OK') {
                        this.lidifi = resp.LOVIDIFI;
                    }
                    this.ismostrarIdifi = false;
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                    this.ismostrarIdifi = false;
                });
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.cusuarioregistro = this.appService.dtoServicios.mradicacion['cu'];
        this.registro.fregistro = new Date().getTime();
        this.registro.activo = 1;
    }

    actualizar() {
        super.actualizar();
    }

    eliminar() {
        super.eliminar();
    }

    cancelar() {
        super.cancelar();
    }

    public selectRegistro(registro: any) {
        super.selectRegistro(registro);
        if (!registro.mdatos.codIdthbifis && registro.idthbifis) {
            const findIndex: number = this.lidifi.findIndex(m => m.IDIFI == registro.idthbifis);
            if (findIndex != -1) {
                this.registro.mdatos.codIdthbifis = this.lidifi[findIndex].DESCRIPCION;
            }
        }
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cbanco', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.addSubquery('TcajBanco', 'nombre', 'nbanco', 'i.pk = t.pk.cbanco');
        consulta.cantidad = 25;
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
        // this.mfiltros.activo = 1;
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosConsulta();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        this.rqMantenimiento.lmantcomp = mantenimiento.upd;
        mantenimiento.upd = [];
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        if (resp.cod === 'OK') {
            this.consultar();
        }
    }

    mostrarLovBanco() {
        this.lovBancosComp.showDialog();
    }

    fijaLovBanco(reg: LovSelectedI<LovBancoI>) {
        this.registro.pk.cbanco = reg.registro.pk;
        this.registro.mdatos.nbanco = reg.registro.nombre;
    }

    mostrarLovIdthbifis() {
        this.lovIdifiComp.showDialogLov();
    }

    seleccionadoLovIdifi(reg: any) {
        this.registro.idthbifis = reg.registro.IDIFI;
        this.registro.mdatos.codIdthbifis = reg.registro.DESCRIPCION;
    }
}
