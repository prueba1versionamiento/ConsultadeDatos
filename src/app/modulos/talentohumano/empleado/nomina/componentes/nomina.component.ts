import { Component, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovNominaComponent } from '../../../lov/nomina/componentes/lov.nomina.component';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { DataViewModule } from 'primeng/dataview';
import { ProgressBarModule } from 'primeng/progressbar';
import { PanelModule } from 'primeng/panel';



@Component({
    selector: 'app-nomina',
    templateUrl: 'nomina.html',
    standalone: true,
    imports: [SharedModule, LovNominaComponent, PanelModule, ProgressBarModule, DataViewModule],
})
export class NominaComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('lovnomina', { static: false })
    private lovNomina: LovNominaComponent;

    public ltiponomina: SelectItem[] = [{ label: '...', value: null }];

    public lmes: SelectItem[] = [{ label: '...', value: null }];

    public mostrarEditar = true;

    public lprogreso = null;
    public lotefinalizado = true;
    private interval = null;
    public numejecucion = null;

    constructor(router: Router, appService: AppService, public route: ActivatedRoute) {
        super(router, appService, 'ABSTRACT', 'NOMINA', true, true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init();
        if (this.tran === 47) {
            this.mcampos.anionomina = this.anioactual;
        }

        if (this.tran === 40 || this.tran === 41) {
            this.mostrarEditar = false;
        }
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
    }

    actualizar() {
        this.registro.fnomina = this.fechaToInteger(this.mcampos.camposfecha.fnomina);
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
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta() {
        this.fijarFiltrosConsulta();
        // Consulta datos.

    }


    public fijarFiltrosConsulta() {

    }

    validaFiltrosConsulta(): boolean {
        return true;
    }

    habilitarEdicion() {
        return super.habilitarEdicion();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {

        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.anionomina = this.mcampos.anionomina;
        this.rqMantenimiento.mesnomina = this.mcampos.mesnomina;
        this.rqMantenimiento.ctiponomina = this.mcampos.ctiponomina;

        if (this.tran === 47) {
            this.rqMantenimiento.descripcion = this.mcampos.descripcion;
            this.rqMantenimiento.CLOTE = 'CREAR-NOMINA';
        }
        if (this.tran === 41) {
            this.rqMantenimiento.CLOTE = 'PAGO-NOMINA';
        }

        super.grabar();
    }

    public crearDtoMantenimiento() {
        // No existe para el padre
    }

    validaGrabar() {
        if (this.tran === 40 || this.tran === 41) {
            return true;
        }
        return super.validaGrabar();
    }

    public postCommit(resp: any) {
        if (resp.cod != 'OK') {
            return;
        }
        if (resp.cod === 'OK') {
            this.numejecucion = resp.numejecucion;
            this.lotefinalizado = false;
            this.consultaProgreso();
        }
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consultaMes = super.crearConsulta('TthuMes', 'Y', 't.pk', {}, {});
        consultaMes.cantidad = 20;
        this.addConsultaCatalogos('MES', consultaMes, this.lmes, super.llenaListaCatalogo, 'pk');

        const consultaTipoNomina = super.crearConsulta('TthuTipoNomina', 'Y', 't.nombre', {}, {});
        consultaTipoNomina.cantidad = 20;
        this.addConsultaCatalogos('TIPONOMINA', consultaTipoNomina, this.ltiponomina, super.llenaListaCatalogo, 'pk');

        this.ejecutarConsultaCatalogos();
    }

    mostrarLovNomina(): void {
        if (this.tran === 40) {
            this.lovNomina.mfiltrosigual.cerrada = false;
        }
        if (this.tran === 41) {
            this.lovNomina.mfiltrosigual.cerrada = true;
            this.lovNomina.mfiltrosigual.pagada = false;
        }
        this.lovNomina.consultar();
        this.lovNomina.showDialog();
    }

    fijarLovNominaSelec(reg: any): void {
        if (reg.registro !== undefined) {
            this.mcampos.anionomina = reg.registro.pk.anio;
            this.mcampos.mesnomina = reg.registro.pk.cmes;
            this.mcampos.ctiponomina = reg.registro.pk.ctiponomina;
            this.mcampos.cerrada = reg.registro.cerrada;
            this.mcampos.pagada = reg.registro.pagada;
            this.mcampos.descripcion = reg.registro.descripcion;
        }
    }

    public consultaProgreso() {
        if (this.tran == 40) {
            return;
        }
        this.interval = setInterval(() => {
            this.consultaProgresoLote();
        }, 8000);
    }

    private consultaProgresoLote() {
        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'PROGLOTE';
        rqConsulta.clote = this.rqMantenimiento.CLOTE;
        rqConsulta.numejecucion = this.numejecucion;
        rqConsulta.cmodulo = this.mod;
        rqConsulta.ctransaccion = this.tran;

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API, loading: false })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        clearInterval(this.interval);
                        this.lotefinalizado = true;
                        return;
                    }
                    this.lprogreso = resp.PROGRESO;
                    let finaliza = true;
                    for (const i in this.lprogreso) {
                        if (this.lprogreso.hasOwnProperty(i)) {
                            const item = this.lprogreso[i];
                            if ((item['estado'] !== 'F')) {
                                finaliza = false;
                            }
                        }
                    }
                    if (finaliza) {
                        clearInterval(this.interval);
                        this.lotefinalizado = true;
                    }
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }

}
