import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { environment } from 'src/environments/environment';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { CimaUtil } from '@cima/libreria/util/componentes/cima-util.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

@Component({
    selector: 'app-cierre-boveda',
    templateUrl: 'arqueoBoveda.html',
    standalone: true,
    imports: [SharedModule, JasperModule],
})
export class ArqueoBovedaComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

    @ViewChild('reptransacefe', { static: false })
    public jasper: JasperComponent;

    public ldenominaciones = [];
    public lmonedas: SelectItem[] = [{ label: '...', value: null }];

    lmovingresos: any = [];
    lmovegresos: any = [];
    totalDenomina = 0.0;
    totIngreso = 0.0;
    totEgreso = 0.0;
    totBoveda = 0.0;
    totFaltante = null;
    totSobrante = null;
    mostrartrans = true;
    mostrardenomina = false;
    permitirdescargareporte = false;
    horainicio = "";
    horafin = "";

    public mostrarjasper = false;
    public mostrarbotoncomentario = false;
    public mostrarjasperarqueo = false;
    listaCheques = [];
    private reporteimpreso = false;

    comentario;
    usuarioArqueo;
    passWordArqueo;
    pkBovedaArqueo;

    constructor(router: Router, appService: AppService) {// ya estan definidos los alias
        super(router, appService, 'CUADRECAJA', 'MOVIMIENTOS_CUADRE_BOV', false, false); // true cuendo es pk compuesto
        this.componentehijo = this;
    }

    ngOnInit() {
        super.init(this.formFiltros);
        if (this.tran === 154) {
            this.mostrartrans = false;
            this.mostrardenomina = true;
            this.permitirdescargareporte = false;
        }
        this.consultarCatalogos();
        var today = new Date();
        this.horainicio = today.getHours() + ":" + today.getMinutes();
    }

    ngAfterViewInit() {

    }

    crearNuevo() {// primero crea un registro
        super.crearNuevo();
        this.registro.ccompania = this.appService.dtoServicios.mradicacion.ccompania; // esta ligado al usuario
        // this.registro.optlock = 0;
    }

    actualizar() { // Cuando doy confirmar se ejecuta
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
        this.rqConsulta.mdatos.CODIGOCONSULTA = 'MOVIMIENTOS_CUADRE_BOV';
        this.rqConsulta.mdatos.codmoneda = this.mfiltros.cmoneda;
        this.rqConsulta.mdatos.codusuario = this.appService.dtoServicios.mradicacion.cusuario;
        this.rqConsulta.mdatos.cventanillaext = this.appService.dtoServicios.mradicacion['cvent'];
        super.consultar();
    }

    private fijarFiltrosConsulta() {
    }

    validaFiltrosConsulta(): boolean {
        return super.validaFiltrosRequeridos();
    }

    /**Se llama automaticamente luego de ejecutar una consulta. */
    public postQuery(resp: any) {
        this.clasificarIngresosEgresos(resp);
        super.postQueryEntityBean(resp);
        if (resp.cod == 'OK') {
            this.listaCheques = resp.LISTACHEQUES;
        }
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        if (this.tran === 154) {
            return; // No grabar arqueo de boveda
        }
        if (this.tran == 53 && !this.reporteimpreso) {
            this.mostrarMensajeError('IMPRIMA EL REPORTE DE CUADRE DE BOVEDA Y LUEGO GRABE LA TRANSACCIÓN');
            return;
        }
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.cmoneda = this.mfiltros.cmoneda;
        this.rqMantenimiento.faltante = this.totFaltante;
        this.rqMantenimiento.sobrante = this.totSobrante;
        super.grabar({ multiplecommit: false });
    }

    public ejecutarArqueo() {
        if (this.estaVacio(this.usuarioArqueo) || this.estaVacio(this.passWordArqueo)) {
            this.mostrarMensajeError('USUARIO Y/O PASSWORD DEL USUARIO AUTORIZADOR REQUERIDO');
            return;
        }
        var today = new Date();
        this.horafin = today.getHours() + ":" + today.getMinutes();
        this.rqMantenimiento.u = this.usuarioArqueo;
        this.rqMantenimiento.p = CimaUtil.hashSHA256(this.passWordArqueo);
        this.lmantenimiento = []; // Encerar Mantenimiento
        this.rqMantenimiento.cmoneda = this.mfiltros.cmoneda;
        this.rqMantenimiento.monto = this.totalDenomina;
        this.rqMantenimiento.usuariocajero = this.appService.dtoServicios.mradicacion.cusuario;
        this.rqMantenimiento.faltante = this.totFaltante;
        this.rqMantenimiento.sobrante = this.totSobrante;
        this.rqMantenimiento.hinicio = this.horainicio;
        this.rqMantenimiento.hfin = this.horafin;
        this.rqMantenimiento.saldoboveda = this.totBoveda;
        //this.rqMantenimiento.observacion = this.observacion;

        this.rqMantenimiento.ldenominacion = JSON.stringify(this.obtenerLista());
        super.grabar({ multiplecommit: false });
    }

    guardarComentario() {
        const metadataMantenimiento: any = new Object();
        if (this.estaVacio(this.usuarioArqueo) || this.estaVacio(this.passWordArqueo)) {
            this.mostrarMensajeError('USUARIO Y/O PASSWORD DEL USUARIO AUTORIZADOR REQUERIDO');
            return;
        }
        metadataMantenimiento.u = this.usuarioArqueo;
        metadataMantenimiento.p = CimaUtil.hashSHA256(this.passWordArqueo);
        metadataMantenimiento['CODMODULOORIGEN'] = this.mod;
        metadataMantenimiento['CODTRANSACCIONORIGEN'] = this.tran;
        metadataMantenimiento['cmodulo'] = this.mod;
        metadataMantenimiento['ctransaccion'] = 154;
        metadataMantenimiento.observacion = this.comentario;
        metadataMantenimiento.esObservacion = true;
        metadataMantenimiento.fArqueo = this.pkBovedaArqueo['farqueo'];
        metadataMantenimiento.pCusuariocajero = this.pkBovedaArqueo['cusuariocajero'];
        metadataMantenimiento.pSecuencia = this.pkBovedaArqueo['secuencia'];
        this.limpiarMensajes();
        this.appService.dtoServicios.ejecutarRestMantenimiento(metadataMantenimiento, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API }).subscribe(
            resp => {
                this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.

                if (resp.cod != 'OK') {
                    return;
                } else {
                    this.mostrarMensajeSuccess("COMENTARIO REGISTRADO CORRECTAMENTE");
                    this.mostrarbotoncomentario = false;
                    this.mostrarjasperarqueo = true;
                }
            },
            error => {
                this.appService.dtoServicios.manejoError(this.tabid, error);
                this.grabo = false;
            }
        );
    }


    public obtenerLista() {
        let listadenominaciones = [];
        this.ldenominaciones.forEach(item => {
            if (item.total != null && item.total != undefined && item.total > 0) {
                listadenominaciones.push(item);
            }
        });
        return listadenominaciones;
    }

    public postCommit(resp: any) {
        super.postCommitEntityBean(resp);
        if (this.tran === 154 && resp.cod === 'OK') {
            this.mostrardenomina = false;
            this.mostrartrans = true;
            this.pkBovedaArqueo = resp.pkBovedaArqueo;
            this.mostrarbotoncomentario = true;
        }

        if (resp.cod === 'OK') {
            this.mostrarjasper = true;
        }
    }


    public permitirDescarga() {
        this.rqMantenimiento.comentarioCaja = this.comentario;
        super.grabar({ multiplecommit: false });
        this.permitirdescargareporte = true;

    }

    consultarCatalogos(): any {
        this.encerarConsultaCatalogos();
        const consultaMoneda = super.crearConsulta('TgenMoneda', 'Y', 't.nombre', {}, {});
        this.addConsultaCatalogos('MONEDAS', consultaMoneda, this.lmonedas, this.llenarMonedas, 'pk', this.componentehijo);
        this.ejecutarConsultaCatalogos();
    }

    public llenarMonedas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
        super.llenaListaCatalogo(pLista, pListaResp, campopk, false, componentehijo);
        const cmoneda = pLista[0].value;
        componentehijo.mfiltros.cmoneda = cmoneda;
        componentehijo.consultar();
        componentehijo.consultarDenominaciones(cmoneda);
    }


    clasificarIngresosEgresos(resp: any) {
        this.lmovingresos = [];
        this.lmovegresos = [];
        this.totIngreso = 0.0;
        this.totEgreso = 0.0;
        this.totBoveda = 0.0;
        this.totSobrante = 0.0;
        this.totFaltante = 0.0;


        if (resp.cod === 'OK') {
            this.mostrarjasper = true;
        }

        const lmovimientos = resp.MOVIMIENTOS_CUADRE_BOV;
        const saldoboveda = resp.SALDOBOVEDA;

        for (const item of lmovimientos) {
            if (item.debito === 'D') {
                this.lmovingresos.push(item);
                this.totIngreso += item.monto;
            } else {
                this.lmovegresos.push(item);
                this.totEgreso += item.monto;
            }
        }
        this.totBoveda = this.totIngreso - this.totEgreso;
        // si los ingresos son mayores a los egresos es un faltante
        if (saldoboveda > 0) {
            this.totFaltante = Math.abs(saldoboveda);
        } else {
            this.totSobrante = Math.abs(saldoboveda);;
        }
        this.totBoveda = saldoboveda;

        this.totIngreso = parseFloat(this.totIngreso.toFixed(2));
        this.totEgreso = parseFloat(this.totEgreso.toFixed(2));
        this.totBoveda = parseFloat(this.totBoveda.toFixed(2));
        this.totSobrante = parseFloat(this.totSobrante.toFixed(2));
        this.totFaltante = parseFloat(this.totFaltante.toFixed(2));
    }

    public consultarDenominaciones(cmoneda: any) {
        if (this.tran !== 154) {
            return; // Solo consultar para arqueo de boveda
        }
        this.ldenominaciones = [];
        const rqConsulta: any = new Object();
        rqConsulta.cmoneda = cmoneda;
        rqConsulta.CODIGOCONSULTA = 'DENOMINA-DECLARACION-EFECTIVO';
        this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
            .subscribe(
                resp => {
                    this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
                    if (resp.cod !== 'OK') {
                        return;
                    }
                    this.ldenominaciones = resp.LCIERREDENOMINACION;
                },
                error => {
                    this.appService.dtoServicios.manejoError(this.tabid, error);
                });
    }

    public subTotal(reg: any) {
        let tmpTotal = reg.valordenominacion * Number(reg.cantidad);
        tmpTotal = parseFloat(tmpTotal.toFixed(2));
        reg.total = tmpTotal;
        this.total();
    }

    total() {
        this.totalDenomina = 0.0;
        for (const registro of this.ldenominaciones) {
            this.totalDenomina += registro.total;
        }
        this.totalDenomina = parseFloat(this.totalDenomina.toFixed(2));
        const aux = this.totBoveda - this.totalDenomina;
        this.totSobrante = 0.0;
        this.totFaltante = 0.0;
        if ((aux) < 0) {
            this.totSobrante = Math.abs(aux);
        } else {
            this.totFaltante = Math.abs(aux);
        }

        this.totSobrante = parseFloat(this.totSobrante.toFixed(2));
        this.totFaltante = parseFloat(this.totFaltante.toFixed(2));
    }

    public descargarReporte(): void {
        this.jasper.nombreReporteJasper = '4/transacciones_generales.jasper';
        this.jasper.nombreArchivo = 'Transacciones Generales';

        // Agregar parametros
        this.jasper.parametros.fcorte = this.appService.dtoServicios.mradicacion['fcontable'];
        this.jasper.parametros.usuariocajero = this.appService.dtoServicios.mradicacion['cu'];
        this.jasper.generaReporteCore();
        this.reporteimpreso = true;
    }

    public arqueoBoveda(): void {
        this.jasper.nombreReporteJasper = '4/arqueo_boveda.jasper';
        //EVITAR CAMBIAR EL NOMBRE YA QUE ESTA PERMITE CREAR LA ESTRUCTURA DEL DIRECTORIO EN EL REPOSITORIO
        this.jasper.nombreArchivo = 'ARQUEO BOVEDA';
        this.jasper.rqMantenimiento.comentario = this.comentario;
        this.jasper.parametros.fcorte = this.appService.dtoServicios.mradicacion['fcontable'];
        this.jasper.parametros.usuariocajero = this.appService.dtoServicios.mradicacion['cu'];
        this.jasper.parametros.nombrecajero = this.appService.dtoServicios.mradicacion['np'];
        this.jasper.parametros.nombrerol = this.appService.nrol;
        this.jasper.parametros.hfin = this.horafin;
        this.jasper.generaReporteCore();

    }
}
