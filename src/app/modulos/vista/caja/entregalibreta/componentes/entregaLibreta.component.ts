import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { ImpresionService } from '../../../../../util/servicios/impresion.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovOperVistaComponent } from '@cima/modulos/vista/lov/oper/componentes/lov.operVista.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { SelectItem } from 'primeng/api';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-entrega-libreta',
    templateUrl: 'entregaLibreta.html',
    standalone: true,
    imports: [SharedModule, JasperModule, LovOperVistaComponent]
})
export class EntregaLibretaComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(LovOperVistaComponent, { static: false })
    private lovOperacionVista: LovOperVistaComponent;

    @ViewChild('vista', { static: false })
    public jasper: JasperComponent;


    consultaRubros = true;

    public total = 0;
    public ccatalogosincosto = 501;
    public ccatalogoconcosto = 500;
    public mostrarbtnimpresion = false;
    public lmotivos: SelectItem[] = [{ label: '...', value: null }];
    public lmotivossincosto: SelectItem[] = [{ label: '...', value: null }];

    textoimpresion: string;

    constructor(router: Router, appService: AppService, public impresionService: ImpresionService) {
        super(router, appService, 'DtoRubro', 'RUBROS', false, false);
        this.componentehijo = this;
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init(this.formFiltros);
        if (this.tran === 14) {
            this.consultar();
        }
        this.consultarCatalogos();
    }

    ngAfterViewInit() {
    }

    actualizar() {
        super.actualizar();
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.rqConsulta.CODIGOCONSULTA = 'RUBROSTRANSACCION';
        this.crearDtoConsulta();
        super.consultar();
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const consultaMotivoReposicion = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: this.ccatalogoconcosto, activo: true }, {});
        consultaMotivoReposicion.cantidad = 50;
        this.addConsultaCatalogos('MOTIVOREPOSICION', consultaMotivoReposicion, this.lmotivos, super.llenaListaCatalogo, 'pk.cdetalle');

        const MotivoReposicionSinCosto = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', { pk_ccatalogo: this.ccatalogosincosto, activo: true }, {});
        MotivoReposicionSinCosto.cantidad = 50;
        this.addConsultaCatalogos('MOTIVOREPOSICIONSINCOSTO', MotivoReposicionSinCosto, this.lmotivossincosto, super.llenaListaCatalogo, 'pk.cdetalle');
        this.ejecutarConsultaCatalogos();
    }



    public crearDtoConsulta(): Consulta {
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.nombre', this.mfiltros, this.mfiltrosesp);
        this.addConsulta(consulta);
        return consulta;
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        super.postQueryEntityBean(resp);
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        if (this.estaVacio(this.rqMantenimiento.coperacion)) {
            this.mostrarMensajeError('NÚMERO DE CUENTA (OPERACIÓN) REQUERIDA');
            return;
        }
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.csucursalespecie = this.appService.dtoServicios.mradicacion.csucursal;
        this.rqMantenimiento.cagenciaespecie = this.appService.dtoServicios.mradicacion.cagencia;
        this.rqMantenimiento.ctipoespecie = 'VISLIBAH';
        this.rqMantenimiento.coperacionvista = this.mcampos.coperacionvista;
        this.rqMantenimiento.cpersona = this.mcampos.cpersona;
        if (this.tran === 7) {
            this.rqMantenimiento.cmotivos = this.ccatalogosincosto.toString();
        } else {
            this.rqMantenimiento.cmotivos = this.ccatalogoconcosto.toString();
        }

        this.rqMantenimiento.cmotivosdetalle = this.mcampos.motivos;
        this.rqMantenimiento.monto = this.total;
        this.crearDtoMantenimiento();
        // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1, true);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        if (resp.cod === 'OK') {
            this.textoimpresion = resp.textoimpresion;
            this.imprimir();
            this.mostrarbtnimpresion = true;
        }
    }

    validaGrabar() {
        if (!this.validaFiltrosConsulta('DEBE COMPLETAR LOS CAMPOS REQUERIDOS')) {
            return false;
        }
        return super.validaGrabar();
    }

    public consultarCostoLibreta() {
        if (this.tran === 7) {
            // cambio de libreta sin costo.
            this.rqMantenimiento.monto = 0;
            return;
        }
        if (this.tran === 14) {
            this.calculaComision(0);
        }
    }

    /**
     * La consulta se ejecuta en lov de operaciones vista.
     */
    public manejarDatosLovOperacionVista(resp: any) {
        if (resp.cod !== 'OK') {
            return;
        }
        this.mcampos.coperacionvista = resp.OPERACION.coperacionvista;
        this.mcampos.cpersona = resp.OPERACION.cpersona;
        this.mcampos.cmoneda = resp.OPERACION.cmoneda;

        this.rqMantenimiento.cmoneda = resp.OPERACION.cmoneda;
        this.rqMantenimiento.coperacion = this.mcampos.coperacionvista;
        this.consultarCostoLibreta();
    }

    /**Muestra lov de operaciones a la vista para creditos a cuenta. */
    mostrarLovOperacionVista(): void {
        this.lovOperacionVista.mfiltros.cestatus = 'ACT';
        this.lovOperacionVista.showDialogPersona();
    }

    /**Retorno de lov de operacion de vista. */
    fijarLovOperacionVistaSelec(reg: any): void {
        this.mcampos.cmoneda = reg.registro.cmoneda;
        this.mcampos.coperacionvista = reg.registro.coperacion;
        this.mcampos.cpersona = reg.registro.mcampos.cpersona;
        this.rqMantenimiento.cmoneda = reg.registro.cmoneda;
        this.rqMantenimiento.coperacion = reg.registro.coperacion;
        this.consultarCostoLibreta();
    }

    fijarListaMotivos(reg: any): void {

    }

    public imprimir() {
        this.impresionService.imprimirTextoPlano(this.textoimpresion, this.appService.dtoServicios.mradicacion.host_imp_slip);
    }

    public calculaComision(monto: number) {
        const rqConsulta: any = new Object();
        rqConsulta.CODIGOCONSULTA = 'CALCULARCOMISIONES';
        rqConsulta.coperacion = this.mcampos.coperacionvista;
        rqConsulta.cpersona = this.mcampos.cpersona;
        rqConsulta.cconcepto = 16;
        rqConsulta.monto = monto;
        rqConsulta.cmoneda = this.rqMantenimiento.cmoneda;
        rqConsulta.cpersona = this.mcampos.cpersona;
        rqConsulta.rubro = 1;

        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    const lrubrosresp = resp.RUBROS;
                    for (const i in this.lregistros) {
                        if (this.lregistros.hasOwnProperty(i)) {
                            const item = this.lregistros[i];
                            for (const j in lrubrosresp) {
                                if (lrubrosresp.hasOwnProperty(j)) {
                                    const itemresp = lrubrosresp[j];
                                    if (item.rubro === itemresp.rubro) {
                                        item.monto = itemresp.valor;
                                    }
                                }
                            }
                        }
                    }
                    this.sumaTotal();
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }

    public sumaTotal() {
        this.total = 0;
        for (const i in this.lregistros) {
            if (this.lregistros.hasOwnProperty(i)) {
                const item = this.lregistros[i];
                if (!this.estaVacio(item.monto) && !isNaN(item.monto) && (item.desabilitar)) {
                    this.total += parseFloat(item.monto);
                }
            }
        }
        this.total = parseFloat(this.total.toFixed(2));
    }

    descargarSolicitudLibreta(): void {
        this.jasper.encerar();
        this.jasper.nombreReporteJasper = '5/reposicion_libreta_perdida.jasper';
        this.jasper.nombreArchivo = 'SOLICITUD_REPOSICION_LIBRETA_CUENTA_' + this.mcampos.coperacionvista;

        // Agregar parametros
        this.jasper.parametros.coperacion = this.mcampos.coperacionvista;
        this.jasper.parametros.csucursalope = this.appService.dtoServicios.mradicacion.csucursal;
        this.jasper.parametros.np = this.appService.dtoServicios.mradicacion.np;
        this.jasper.parametros.nrol = this.appService.nrol;
        this.jasper.parametros.cmotivo = this.mcampos.motivos.toString();

        this.jasper.generaReporteCore();

    }
}
