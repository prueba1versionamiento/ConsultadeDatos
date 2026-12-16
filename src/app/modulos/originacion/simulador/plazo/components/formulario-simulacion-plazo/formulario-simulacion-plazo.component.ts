import { AfterViewInit, Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { NgForm } from '@angular/forms';
import { Router } from '@angular/router';
import { Producto } from '@cima/modulos/originacion/interfaces/ingresa-solicitud.interface';
import { SimulacionDPFData } from '@cima/modulos/originacion/interfaces/seguimiento.interface';
import { SolicitudComponent } from '@cima/modulos/plazo/originacion/solicitudsimulacion/tab/datosgenerales/componentes/_solicitud.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { SelectItem } from 'primeng/api';
import { environment } from 'src/environments/environment';
import { Message } from '@cima/libreria/Message';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-formulario-simulacion-plazo',
  templateUrl: './formulario-simulacion-plazo.html',
  standalone: true,
  imports: [SharedModule, SolicitudComponent],
})
export class FormularioSimulacionPlazoComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formularioSolicitud', { static: true }) formularioSolicitud: NgForm;

  @ViewChild(SolicitudComponent, { static: true })
  solicitud: SolicitudComponent;

  @Output() eventoMostrarMensaje = new EventEmitter<Message[]>();
  @Output() eventoMostrarError = new EventEmitter<any>();
  @Input() mcampospadre: any;
  /**
   * DATOS DE _SOLICITUD
   */

  public lbasecalculo: SelectItem[] = [{ label: '...', value: null }];
  public pagoVencimiento: boolean = true;
  public ltablaamortizacion: SelectItem[] = [{ label: '...', value: null }];
  public mtotales: any;
  public mtable: any[] = [];
  public regtasa: any;
  public tasaoriginal: number = 0
  public cfrecuencia: number = null;
  /****************** */

  /**
   * de _DatosGenerales
   */
  public tipopersona: string = 'N';
  /******************** */

  /**
   * PROVIENE DE SOLICITUDSIMULACION
   */

  public consultaVinculacionFamiliar: boolean = false;

  public editable: boolean = false;
  regproducto: Partial<Producto> = {
    pk: { cmodulo: 0, cproducto: 0 },
  };

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TplaSolicitud', 'TPLASOLICITUD', false, false);
    this.componentehijo = this;
  }

  ngOnInit(): void {
    this.consultaVinculacionFamiliar = false;
  }

  ngAfterViewInit(): void {
    this.consultarCatalogos();
  }

  cargarDatos(datosSimulacion: SimulacionDPFData): void {
    this.solicitud.registro.cmoneda = datosSimulacion.cmoneda;
    this.solicitud.registro.ctabla = datosSimulacion.ctabla;
    this.solicitud.registro.cproducto = datosSimulacion.cproducto;
    this.solicitud.cambiarTipoProducto({ value: datosSimulacion.cproducto });
    this.solicitud.registro.ctipoproducto = datosSimulacion.ctipoproducto;

    setTimeout(() => {
      this.solicitud.registro.cfrecuecia = datosSimulacion.cfrecuencia;
      this.solicitud.actualizaFrecuencia();
      this.solicitud.registro.tasa = datosSimulacion.tasa;
      this.solicitud.registro.plazo = datosSimulacion.plazo;
      this.solicitud.registro.efectivo = datosSimulacion.monto;
      this.solicitud.calcularTasa();
      this.solicitud.calcularCuotas();
      this.solicitud.sumarMontos();
      this.solicitud.registro.cmodulo = 6;

      this.cfrecuencia = datosSimulacion.cfrecuencia;
      this.solicitud.registro.cfrecuecia = datosSimulacion.cfrecuencia;
      this.solicitud.registro.tasa = datosSimulacion.tasa;
      this.ejecutarSimulacion();
    }, 1000);
  }

  /**
   * CATALOGO DE CONSULTA DE PLAZO
   */
  consultarCatalogos() {
    this.encerarConsultaCatalogos();
    const mfiltrosProd: any = { pk_cmodulo: 6, activo: 1 };
    const consultaProd = super.crearConsulta('TgenProducto', 'Y', 't.nombre', mfiltrosProd, {});
    consultaProd.cantidad = 100;
    this.addConsultaCatalogos('PRODUCTO', consultaProd, this.solicitud.lproducto, super.llenaListaCatalogo, 'pk.cproducto');

    const mfiltrosTipoProd: any = { pk_cmodulo: 6, activo: 1 };
    const consultaTipoProd = super.crearConsulta('TgenTipoProducto', 'Y', 't.nombre', mfiltrosTipoProd, {});
    consultaTipoProd.addSubquery('TplaProducto', 'permitesolicitud', 'permitesolicitud', 'i.pk.cproducto = t.pk.cproducto and i.pk.ctipoproducto = t.pk.ctipoproducto');

    consultaTipoProd.cantidad = 100;
    this.addConsultaCatalogos('TIPOPRODUCTO', consultaTipoProd, this.solicitud.ltipoproducto, this.llenarTipoProducto, '', this.componentehijo);

    const consultaFrec = super.crearConsulta('TgenFrecuencia', 'Y', 't.nombre', {}, {});
    consultaFrec.cantidad = 100;
    this.addConsultaCatalogos('FRECUENCIAS', consultaFrec, this.solicitud.lfrecuenciainteres, super.llenaListaCatalogo, 'pk');

    const consultaTipoTamortizacion = super.crearConsulta('TplaTipoTablaAmortizacion', 'Y', 't.nombre', {}, {});
    consultaTipoTamortizacion.cantidad = 100;
    this.addConsultaCatalogos('TIPOTABLAAMORTIZACION', consultaTipoTamortizacion, this.ltablaamortizacion, super.llenaListaCatalogo, 'pk');

    const consultaBaseCalculo = super.crearConsulta('TgenBaseCalculo', 'Y', 't.nombre', {}, {});
    consultaBaseCalculo.cantidad = 100;
    this.addConsultaCatalogos('BASECALCULO', consultaBaseCalculo, this.lbasecalculo, super.llenaListaCatalogo, 'pk');

    this.ejecutarConsultaCatalogos();
  }

  /**
   * NO
   * @param pLista 
   * @param pListaResp 
   * @param campopk 
   * @param agregaRegistroVacio 
   * @param componentehijo 
   */
  public llenarTipoProducto(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
    this.componentehijo.solicitud.ltipoproductototal = pListaResp.filter((tproducto: any) => tproducto.mdatos.permitesolicitud);
  };

  postQueryCatalogos(resp) {
    if (resp.FRECUENCIAS) {
      this.solicitud.lfrecuencias = resp.FRECUENCIAS;
    }
  }
  /** *********************************************************************************************************/

  /*
  grabar(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento
    if (this.solicitud.lregistros.length === 0) {
      this.solicitud.actualizar();
    }
    if (!this.estaVacio(this.mcampos.csolicitud)) {
      this.rqMantenimiento.csolicitud = this.mcampos.csolicitud;
    }
    // si la tasa de la solicitud es mayor a la tasa de la solicitud aprueba el grupo APRO-TASA-EXTRA.
    this.rqMantenimiento.tasamaxima = this.solicitud.regtasa.margennegociacion + this.solicitud.tasaoriginal;

    this.rqMantenimiento.CODMODULOORIGEN = this.mod;
    this.rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
    this.rqMantenimiento.tasaoriginal = this.solicitud.tasaoriginal;
    this.rqMantenimiento.cmodulo = 6;
    this.rqMantenimiento.ctransaccion = 100;
    this.rqMantenimiento.essimulacion = true;
    this.rqMantenimiento.generarreporte = false;

    super.addMantenimientoPorAlias(this.solicitud.alias, this.solicitud.getMantenimiento(1));
    super.grabar({ multiplecommit: true, baseurl: environment.ZIMA_TRAMITES_API });
  }
  */

  ejecutarSimulacion(generareporte: boolean = false): void {
    this.lmantenimiento = []; // Encerar Mantenimiento

    if (!this.estaVacio(this.mcampos.csolicitud)) {
      this.rqMantenimiento.csolicitud = this.mcampos.csolicitud;
    }
    this.solicitud.formvalidado = true;
    //
    this.solicitud.registro.cpersona = this.rqMantenimiento.cpersona;
    //
    this.solicitud.registro.cmodulo = 6;
    this.solicitud.selectRegistro(this.solicitud.registro);
    this.solicitud.actualizar();

    this.rqMantenimiento.CODMODULOORIGEN = this.mod;
    this.rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
    this.rqMantenimiento.cmodulo = 6;
    this.rqMantenimiento.ctransaccion = 104;
    this.rqMantenimiento.essimulacion = true;
    this.rqMantenimiento.generarreporte = generareporte;
    // this.rqMantenimiento.cpersona = this.mcampos.cpersona;

    if (!this.validaGrabar()) {
      return;
    }

    super.addMantenimientoPorAlias(this.solicitud.alias, this.solicitud.getMantenimiento(1));
    super.grabar({ baseurl: environment.ZIMA_TRAMITES_API });
  }

  postCommit(resp: any): void {
    if (resp.cod === 'OK' && resp.reportebyte) {
      const blob = this.base64toBlob(resp.reportebyte, "application/pdf");
      const url = URL.createObjectURL(blob);
      window.open(url);
      return;
    }
    if (resp['TABLA'] !== undefined) {
      this.mtable = resp.TABLA;
      this.mtotales = resp.TOTALES[0];
      this.mtotales.tasa = this.solicitud.registro.tasa;
      if (resp.TABLA.length > 0) {
        this.mtotales.porcretenido = resp.TABLA[0].porcentret;
      }
      this.mtotales.totalretenido = resp.TABLA.reduce((ac: number, v: any) => ac + v.retenido, 0);
      this.mtotales.plazo = resp.plazo;
      if (this.cfrecuencia) {
        this.solicitud.registro.cfrecuecia = this.cfrecuencia;
        this.cfrecuencia = null;
        this.solicitud.calcularCuotas();
      }
    }
  }

  cancelar(): void {
    this.mtotales = null;
    this.mtable = [];
    this.solicitud.limpiar();
    this.solicitud.registro.cproducto = null;
    this.solicitud.registro.efectivo = null;
    this.solicitud.registro.plazo = null;
    this.solicitud.lfrecuenciainteres = [];
    this.solicitud.registro.cfrecuecia = null;
  }

  setearPersonaSolicitud(seleccionadoPersona: any) {
    this.rqMantenimiento.cpersona = seleccionadoPersona.temporal ? seleccionadoPersona.cpersonatmp : seleccionadoPersona.cpersona;
  }

  private base64toBlob(base64Data, contentType) {
    contentType = contentType || '';
    const sliceSize = 1024;
    const byteCharacters = atob(base64Data);
    const bytesLength = byteCharacters.length;
    const slicesCount = Math.ceil(bytesLength / sliceSize);
    const byteArrays = new Array(slicesCount);

    for (let sliceIndex = 0; sliceIndex < slicesCount; ++sliceIndex) {
      const begin = sliceIndex * sliceSize;
      const end = Math.min(begin + sliceSize, bytesLength);

      const bytes = new Array(end - begin);
      for (let offset = begin, i = 0; offset < end; ++i, ++offset) {
        bytes[i] = byteCharacters[offset].charCodeAt(0);
      }
      byteArrays[sliceIndex] = new Uint8Array(bytes);
    }
    return new Blob(byteArrays, { type: contentType });
  }
}
