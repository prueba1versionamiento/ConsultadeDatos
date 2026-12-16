import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { FacturaDetalleComponent } from './facturaDetalle.component';
import { LovClienteComponent } from '@cima/modulos/facturacion/lov/cliente/componentes/lov.cliente.component';
import { environment } from 'src/environments/environment';

@Component({
    selector: 'app-facturar',
    templateUrl: 'facturar.html',
    standalone: false
})
export class FacturarComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild(FacturaDetalleComponent, { static: true })
    private detalle: FacturaDetalleComponent;

    @ViewChild(LovClienteComponent, { static: false })
    private lovCliente: LovClienteComponent;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'TfacFactura', 'TFACFACTURA', true);
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        this.detalle.componenteprincipal = this.componentehijo;
        this.detalle.formapago.componenteprincipal = this.componentehijo;

        this.consultarCatalogos();
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        super.crearNuevo();
        this.registro.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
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
    }

    public ejecutarCons(event) {
        this.consultar();
    }

    // Inicia CONSULTA *********************
    consultar() {
        this.crearDtoConsulta();
        super.consultar();
    }

    public crearDtoConsulta(): Consulta {
        this.fijarFiltrosConsulta();
        const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
        consulta.cantidad = 20;
        this.addConsulta(consulta);
        return consulta;
    }

    private fijarFiltrosConsulta() {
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
        this.actualizarFormulario();
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.crearDtoMantenimiento();
        super.addMantenimientoPorAlias(this.detalle.alias, this.detalle.getMantenimiento(2, false, 'TfacFactura', 'pk', 'pk.cfactura'));
        super.addMantenimientoPorAlias(this.detalle.formapago.alias, this.detalle.formapago.getMantenimiento(3, false, 'TfacFactura', 'pk', 'pk.cfactura'));

        super.grabar();
    }

    public crearDtoMantenimiento() {
        const mantenimiento = super.getMantenimiento(1);
        super.addMantenimientoPorAlias(this.alias, mantenimiento);
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        this.detalle.postCommit(resp, this.getDtoMantenimiento(this.detalle.alias));

        if (resp.cod === 'OK' && !this.estaVacio(this.registro.pk)) {
            // LA GENERACION DE LA FACTURA ELECTRONICA SE HACE A FIN DE DIA PARA EVITAR HACER NOTAS DE CREDITO.
            // this.generarFacturaElectronica();
        }
    }

    public generarFacturaElectronica() {
        const rqMantenimiento: any = {};
        rqMantenimiento.CODMODULOORIGEN = this.mod;
        rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
        rqMantenimiento.cmodulo = 15;
        rqMantenimiento.ctransaccion = 100;
        rqMantenimiento.cfactura = this.registro.pk;

        this.appService.dtoServicios.ejecutarRestMantenimiento(rqMantenimiento, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API }).subscribe(
            resp => {
                this.limpiarMensajes();
                this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                this.enproceso = false;
                this.grabo = true;
                if (resp.cod === 'OK') {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: true });
                }
            },
            error => {
                this.appService.dtoServicios.manejoError(this.tabid, error);
                this.enproceso = false;
                this.grabo = false;
            }
        );
    }

    mostrarLovCliente(): void {
        if (!this.lovCliente.consulto) {
            this.lovCliente.consultar();
        }
        this.lovCliente.showDialog();
    }

    fijarLovCliente(reg: any): void {
        this.registro.ccliente = reg.registro.pk;
        this.registro.mdatos.identificacion = reg.registro.identificacion;
        this.registro.mdatos.razonsocial = reg.registro.razonsocial;
        this.registro.mdatos.email = reg.registro.email;
        this.registro.mdatos.direccion = reg.registro.direccion;
    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();

        const mfiltroOrIng: any = { ctipomedida: 4 };
        const consultaOrgIng = super.crearConsulta('TgenUnidadMedida', 'Y', 't.nombre', null, null, mfiltroOrIng);
        consultaOrgIng.cantidad = 100;
        this.addConsultaCatalogos('UNIDADMEDIDA', consultaOrgIng, this.detalle.formapago.lunidadmedida, super.llenaListaCatalogo, 'pk', null, false);

        this.ejecutarConsultaCatalogos();
    }
}
