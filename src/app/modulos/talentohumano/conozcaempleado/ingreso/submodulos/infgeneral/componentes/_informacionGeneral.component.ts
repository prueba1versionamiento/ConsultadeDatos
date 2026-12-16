import { Component, OnInit, AfterViewInit, Input, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { AccionesEditarComponent } from '@cima/util/shared/componentes/accionesEditar.componente';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { Message } from '@cima/libreria/Message';
import { v4 as uuidv4 } from 'uuid';


const NON_US_PERSON = "2";
const US_PERSON = "1";
@Component({
    selector: 'app-informacion-general',
    templateUrl: '_informacionGeneral.html',
    standalone: true,
    imports: [SharedModule, JasperModule],
})
export class InformacionGeneralComponent extends BaseComponent implements OnInit, AfterViewInit {

    @ViewChild(AccionesEditarComponent, { static: false })
    accionesEditar: AccionesEditarComponent;

    @ViewChild('resfiscalcontrol', { static: false })
    public resfiscalcontrol: JasperComponent;

    @ViewChild('resfiscalnat', { static: false })
    public resfiscalnat: JasperComponent;

    @ViewChild('actdatosnat', { static: false })
    public actdatosnat: JasperComponent;

    @Input()
    natural: BaseComponent;

    @Input()
    detalle: BaseComponent;

    @Input()
    direccion: BaseComponent;

    public msgserror: Message[];

    ocultaRepActualizacion = true;

    // true en creacion, se actualiza luego de la consulta en el componente creacionNatrales.component
    public mostrareditar = false;

    public mostrarDialogoReporte = false;


    public ocultarEditar = true;

    public conyugeRegCvil: boolean = false;

    //PARAMETRO QUE INDICA EL PORCENTAJE DE COMPRESION DEL PDF
    porcentajeCompresion: string = null;

    tieneOperaciones: boolean = false;

    constructor(router: Router, appService: AppService) {
        super(router, appService, 'ABSTRACT', 'INFORMACIONGENERAL', true);
    }

    ngOnInit() {
        this.componentehijo = this;
        super.init();
    }

    ngAfterViewInit() {
    }

    crearNuevo() {
        // No existe para el padre
    }

    actualizar() {
        this.msgserror = [];
        var trimIdentificacion = this.detalle.registro.identificacion.replace(/\s/g, "");
        if (trimIdentificacion.length < 5) {
            this.msgserror = [{ id: uuidv4(), severity: 'error', summary: 'LONGITUD DE CAMPO IDENTIFICACIÓN NO PUEDE SER MENOR A 5 CARACTERES' }];
            return;
        }
        this.detalle.registro.identificacion = trimIdentificacion;
        this.mostrarMensajeFormularioW_8BEN();
        // No existe para el padre
    }

    eliminar() {
        // No existe para el padre
    }

    cancelar() {
        // No existe para el padre
    }

    public selectRegistro(registro: any) {
        // No existe para el padre
    }

    // Inicia CONSULTA *********************
    consultar() {
        // No existe para el padre
    }
    // Fin CONSULTA *********************

    // Inicia MANTENIMIENTO *********************
    grabar(): void {
        // No existe para el padre
    }

    public postCommit(resp: any) {
        if (resp.cod == 'OK')
            this.descargarReporteActDatosNaturales();
    }

    mostrarDialogoReportes() {
        this.mostrarDialogoReporte = true;
    }

    cerrarDialogoReportes() {
        this.mostrarDialogoReporte = false;
    }

    descargarReporteResFiscalControl(): void {
        this.resfiscalcontrol.nombreReporteJasper = '3/residenciafiscalPersonasEjercenControl.jasper';
        this.resfiscalcontrol.nombreArchivo = 'RESIDENCIA_FISCAL_EJERCECONTROL_' + this.detalle.registro.pk.cpersona;

        // Agregar parametros
        this.resfiscalcontrol.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
        this.resfiscalcontrol.parametros.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
        this.resfiscalcontrol.parametros.cpersona = this.detalle.registro.pk.cpersona;

        this.resfiscalcontrol.generaReporteCore();
    }

    descargarReporteResFiscalNaturales(): void {
        this.resfiscalnat.nombreReporteJasper = '3/residenciafiscalPersonasNaturales.jasper';
        this.resfiscalnat.nombreArchivo = 'RESIDENCIA_FISCAL_NATURALES_' + this.detalle.registro.pk.cpersona;

        // Agregar parametros
        this.resfiscalnat.parametros.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
        this.resfiscalnat.parametros.cagencia = this.appService.dtoServicios.mradicacion.cagencia;
        this.resfiscalnat.parametros.cpersona = this.detalle.registro.pk.cpersona + '|long';

        this.resfiscalnat.generaReporteCore();
    }

    descargarReporteActDatosNaturales(): void {
        this.rqConsulta.CODIGOCONSULTA = 'GENERAREPORTEPOSTCOMMIT';
        this.rqConsulta.cpersonareporte = this.detalle.registro.pk.cpersona;
        this.rqConsulta.csucursalreporte = this.appService.dtoServicios.mradicacion.csucursal;
        this.rqConsulta.cagenciareporte = this.appService.dtoServicios.mradicacion.cagencia;
        this.rqConsulta.cusuarioreporte = this.appService.dtoServicios.mradicacion.cusuario;
        this.rqConsulta.generarreporte = true;
        this.rqConsulta.fhistoria = this.fechaactualinteger;

        this.rqConsulta.grabarlog = '0';

        if (this.tran !== 62 && this.tran !== 63 && this.tran !== 1022) {
            this.actdatosnat.nombreReporteJasper = '3/solicitud_actualizacion_datos_natural.jasper';
            this.actdatosnat.nombreArchivo = 'SOLICITUD_ACTUALIZACION_DATOS_PERSONA_' + this.detalle.registro.pk.cpersona;
            this.actdatosnat.parametros.npersona = this.appService.dtoServicios.mradicacion['np'];
            this.actdatosnat.parametros.cusuario = this.appService.dtoServicios.mradicacion.cusuario;
            this.actdatosnat.parametros.cpersona = this.detalle.registro.pk.cpersona;

            // Agregar parametros
            this.actdatosnat.agregarparametrosgenerales();
            this.actdatosnat.agregarParametrosCore();
            this.actdatosnat.generaReporteCoreConsulta(this.rqConsulta);
        }
    }

    public mostrarReligionTransaccion(): boolean {
        return this.tran == 62 || this.tran == 63 || this.tran == 1022;
    }

    habilitacionEmail(): boolean {
        let transHabilitarEdicion: boolean = (!this.editable || (this.detalle.componentehijo.tieneemail && this.tran !== 62 && this.tran !== 63 && this.tran !== 1022));
        return transHabilitarEdicion;
    }

    habilitacionCelular(): boolean {
        let transHabilitarEdicion: boolean = (!this.editable || (this.tran !== 62 && this.tran !== 63 && this.tran !== 1022));
        return transHabilitarEdicion;
    }

    onChangeOtraNacionalidad(event: any) {
        if (!event.checked) {
            this.natural.registro.cnacionalidadadicional = null;
            this.natural.registro.mdatos.nnacionalidadadicional = null;
        }
        this.resetCamposFactaCRS();
        this.detalle.registro.tienecodigotin = null;
    }

    validarEspacio(event: KeyboardEvent) {
        if (event.key === ' ') {
            event.preventDefault();
        }
    }

    validarEstadoFACTA(): boolean {
        return (!this.estaVacio(this.detalle.registro.cestatustin) && this.detalle.registro.cestatustin === US_PERSON);
    }

    validarEstadoCRS() {
        return this.validarDetalleIndicioCRS() && this.tieneCodigoTributario();
    }

    validarNacionalidades() {
        const { cnacionalidad, cnacionalidadadicional } = this.natural.registro;
        const esNacionalidaDiferente = !this.estaVacio(cnacionalidad) && cnacionalidad !== 'ECU'
        const esNacionalidadAdicionalDiferente = !this.estaVacio(cnacionalidadadicional) && cnacionalidadadicional !== 'ECU'
        return esNacionalidaDiferente || esNacionalidadAdicionalDiferente;
    }

    validarCampoIndicios() {
        const { cpaisnacimiento } = this.natural.registro;
        const cpaisDiferente = !this.estaVacio(cpaisnacimiento) && cpaisnacimiento !== 'EC';
        const tieneDireccionExtranjera = this.direccion.lregistros.some(src => !this.estaVacio(src.cpais) && src.cpais !== 'EC') ?? false;
        return tieneDireccionExtranjera || cpaisDiferente || this.validarNacionalidades();
    }

    tieneCodigoTributario() {
        const { tienecodigotin } = this.detalle.registro;
        const tienecodigo = !this.estaVacio(tienecodigotin) && tienecodigotin;
        return tienecodigo;
    }

    validarDetalleIndicioFACTA() {
        const { indiciocdetalle } = this.detalle.registro;
        const facta = !this.estaVacio(indiciocdetalle) && indiciocdetalle === 'FATCA';
        return facta;
    }

    validarDetalleIndicioCRS(): boolean {
        const { indiciocdetalle } = this.detalle.registro;
        const crs = !this.estaVacio(indiciocdetalle) && indiciocdetalle === 'CRS';
        return crs;
    }


    obtenerpaisorigen(): string {
        const { cnacionalidad, cnacionalidadadicional } = this.natural.registro;

        const esNacionalidadDiferente = !this.estaVacio(cnacionalidad) && cnacionalidad !== 'ECU'
        if (esNacionalidadDiferente) {
            return this.natural.registro.mdatos.cpaisnacionalidad;
        }
        const esNacionalidadAdicionalDiferente = !this.estaVacio(cnacionalidadadicional) && cnacionalidadadicional !== 'ECU'
        if (esNacionalidadAdicionalDiferente) {
            return this.natural.registro.mdatos.cpaisotranacionalidad;
        }
    }

    mostrarMensajeFormularioW_8BEN() {
        if (!this.estaVacio(this.detalle.registro.cestatustin) && this.detalle.registro.cestatustin === NON_US_PERSON) {
            return this.mostrarMensajeInfo("SE REQUIERE LA FIRMA DEL FORMULARIO W-8BEN");
        }
    }


    resetCamposIndicios() {
        this.detalle.registro.tienecodigotin = null;
        this.detalle.registro.cestatustin = null;
        this.detalle.registro.codigotin = null;
        this.detalle.registro.alternativacodtincdetalle = null;
    }

    resetCamposFactaCRS() {
        this.detalle.registro.cestatustin = null;
        this.detalle.registro.codigotin = null;
        this.detalle.registro.alternativacodtincdetalle = null;
    }

    resetCodigoTin() {
        this.detalle.registro.codigotin = null;
        this.detalle.registro.alternativacodtincdetalle = null;
    }


    validarIndiciosSeleccionados(): boolean {
        const tieneIndicio = this.validarDetalleIndicioFACTA() || this.validarDetalleIndicioCRS();
        const tieneCondicionIndicio = this.validarCampoIndicios();

        if (tieneIndicio && !tieneCondicionIndicio) {
            this.mostrarMensajeError(
                'NO PUEDE SELECCIONAR INDICIOS SI NO EXISTE UNA CONDICIÓN QUE LO REQUIERA.'
            );
            return false;
        }

        return true;
    }

    validarIndicioEstadosUnidos(): boolean {
        const { cpaisnacimiento, cnacionalidad, cnacionalidadadicional } = this.natural.registro;
        const tieneDireccionEstadosUnidos = this.direccion?.lregistros?.some(src => !this.estaVacio(src.cpais) && src.cpais === 'US') ?? false;
        return (cpaisnacimiento === 'US' || cnacionalidad === 'USA' || cnacionalidadadicional === 'USA' || tieneDireccionEstadosUnidos);
    }


    validarIndicioCdetalle(): void {
        if (this.validarIndicioEstadosUnidos()) {
            this.detalle.registro.indiciocdetalle = 'FATCA';
            this.resetCamposIndicios();
        } else {
            this.detalle.registro.indiciocdetalle = null;
            this.resetCamposIndicios();
        }
    }

    obtenerIndicios() {
        if (this.validarIndicioEstadosUnidos()) {
            return this.detalle.componentehijo.lindicios.filter(
                x => x.value == null || x.value === 'FATCA'
            );
        }

        return this.detalle.componentehijo.lindicios.filter(
            x => x.value == null || x.value === 'CRS'
        );

    }

}
