import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { NgForm } from '@angular/forms';
import { Router } from '@angular/router';
import { SolicitudComponent } from '@cima/modulos/plazo/originacion/solicitudsimulacion/tab/datosgenerales/componentes/_solicitud.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { environment } from 'src/environments/environment';
import { ActividadComponente } from '../../components/actividad/actividad.component';
import { validarEmail } from '../../helpers/Validators';
import { ProcesoHijo } from '../../interfaces/seguimiento.interface';
import { SharedModule } from '@cima/util/shared/shared.module';
import { SelectButtonModule } from 'primeng/selectbutton';
import { CheckboxModule } from 'primeng/checkbox';
import { CardModule } from 'primeng/card';
import { FormsModule } from '@angular/forms';

const DEBOUNCE_TIME: number = 800;

@Component({
  selector: 'app-land-page',
  templateUrl: 'landpage.html',
  styleUrls: ['landpage.scss'],
  standalone: true,
  imports: [SharedModule, SelectButtonModule, CardModule, CheckboxModule, FormsModule, SolicitudComponent],
})
export class LandPageComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild(SolicitudComponent, { static: true })
  public solicitud: SolicitudComponent;

  @ViewChild('formDatosPersonales')
  public ngForm: NgForm;

  public optionsSimulacion: SelectItem[] = [];
  public tipoSimulacionSelected: number = 1;
  public mostrarIngreso: boolean = false;
  public terminosCondiciones: boolean = false;
  public buttonSolicitarDisabled: boolean = true;
  public buttonIniciarDisabled: boolean = true;
  public mtotales: any;
  public mtable: any[] = [];

  public lsucursales: any[];
  public seleccionadoSucursal: any;

  public montoUpdate: Subject<string> = new Subject<string>();
  public plazoUpdate: Subject<string> = new Subject<string>();

  private actividadComp: ActividadComponente;

  public showTablaResultado: boolean = false;
  public wsUrl: string = "";

  public constructor(router: Router, appService: AppService) {
    super(router, appService, 'ToProceso', 'INGRESASOLICITUD', false);
    this.componentehijo = this;
    this.actividadComp = new ActividadComponente(router, appService);

    this.montoUpdate.pipe(
      debounceTime(DEBOUNCE_TIME))
      .subscribe(_ => {
        this.solicitud.registro.cfrecuecia = this.tipoSimulacionSelected === 1 ? 4 : 0;
        this.solicitud.sumarMontos()
        if (this.solicitud.registro.efectivo && this.solicitud.registro.plazo) {
          this.ejecutarSimulacion();
        }
      });

    this.plazoUpdate.pipe(
      debounceTime(DEBOUNCE_TIME))
      .subscribe(_ => {
        this.solicitud.registro.cfrecuecia = this.tipoSimulacionSelected === 1 ? 4 : 0;
        this.solicitud.calcularCuotas();
        if (this.solicitud.registro.efectivo && this.solicitud.registro.plazo) {
          this.ejecutarSimulacion();
        }
      });
  }

  public ngOnInit(): void {
    this.optionsSimulacion = [
      { icon: 'pi pi-calendar', label: 'MENSUAL', value: 1 },
      { icon: 'pi pi-calendar-times', label: 'VENCIMIENTO', value: 2 }
    ];
  }

  public ngAfterViewInit(): void {
    this.consultarConsultaParametros();
    this.consultarCatalogos();
    setTimeout(() => {
      this.solicitud.registro.cfrecuecia = 4;
      this.cargarDatos(1);
    }, 1000);
  }

  public ingresarDatos(): void {
    if (this.solicitud.registro.efectivo && this.solicitud.registro.plazo) {
      this.mostrarIngreso = true;
    }
  }

  private resetDatos(): void {
    this.mtotales = null;
  }

  public cargarDatos(event: number): void {
    this.resetDatos();
    this.solicitud.registro.cmodulo = 6;
    this.solicitud.registro.cproducto = event;
    this.solicitud.cambiarTipoProducto({ value: event });
    this.solicitud.registro.ctipoproducto = 1;
    this.solicitud.actualizaFrecuencia();
    this.solicitud.registro.cfrecuecia = event === 1 ? 4 : 0;
  }

  public ejecutarSimulacion(): void {
    this.lmantenimiento = []; // Encerar Mantenimiento

    if (!this.estaVacio(this.mcampos.csolicitud)) {
      this.rqMantenimiento.csolicitud = this.mcampos.csolicitud;
    }

    this.solicitud.formvalidado = true;

    this.solicitud.selectRegistro(this.solicitud.registro);
    this.solicitud.actualizar();

    this.rqMantenimiento.CODMODULOORIGEN = this.mod;
    this.rqMantenimiento.CODTRANSACCIONORIGEN = this.tran;
    this.rqMantenimiento.cmodulo = 6;
    this.rqMantenimiento.ctransaccion = 104;
    this.rqMantenimiento.essimulacion = true;

    if (!this.validaGrabar()) {
      return;
    }

    super.addMantenimientoPorAlias(this.solicitud.alias, this.solicitud.getMantenimiento(1));
    super.grabar({ baseurl: environment.ZIMA_TRAMITES_API });
  }

  public postCommit(resp: any): void {
    if (resp['TABLA'] !== undefined) {
      this.mtable = resp.TABLA;
      this.mtotales = resp.TOTALES[0];
      this.mtotales.tasa = this.solicitud.registro.tasa;
      this.mtotales.plazo = resp.plazo;
      this.buttonSolicitarDisabled = false;
    } else {
      if (resp.cod === 'OK') {
        this.ngForm.reset();
        this.terminosCondiciones = false;
        this.mostrarIngreso = false;
        this.mtotales = null;
        this.mtable = [];
        this.solicitud.registro.efectivo = null;
        this.solicitud.registro.plazo = null;
        this.buttonSolicitarDisabled = true;
      }
    }
  }

  private consultarConsultaParametros(): void {
    const mfiltrosparametrowsurl = {};
    mfiltrosparametrowsurl['pk.codigo'] = 'WHATSAPP_ASISTENTE_URL';
    const consultaParamWsUrl = super.crearConsulta('TgenParametros', 'N', 't.pk', mfiltrosparametrowsurl, null);
    this.addConsultaPorAlias('WSASISTENTEURL', consultaParamWsUrl);

    super.consultar();
  }

  private consultarCatalogos() {
    this.encerarConsultaCatalogos();
    const mfiltrosProd: any = { pk_cmodulo: 6, activo: 1 };
    const consultaProd = super.crearConsulta('TgenProducto', 'Y', 't.nombre', mfiltrosProd, {});
    consultaProd.cantidad = 100;
    this.addConsultaCatalogos('PRODUCTO', consultaProd, this.solicitud.lproducto, super.llenaListaCatalogo, 'pk.cproducto');

    const mfiltrosTipoProd: any = { pk_cmodulo: 6, activo: 1 };
    const consultaTipoProd = super.crearConsulta('TgenTipoProducto', 'Y', 't.nombre', mfiltrosTipoProd, {});
    consultaTipoProd.cantidad = 100;
    this.addConsultaCatalogos('TIPOPRODUCTO', consultaTipoProd, this.solicitud.ltipoproducto, this.llenarTipoProducto, '', this.componentehijo);

    const consultaFrec = super.crearConsulta('TgenFrecuencia', 'Y', 't.nombre', {}, {});
    consultaFrec.cantidad = 100;
    this.addConsultaCatalogos('FRECUENCIAS', consultaFrec, this.solicitud.lfrecuenciainteres, super.llenaListaCatalogo, 'pk');

    const conSucursales = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, { pk_csucursal: 'not in (98,99)' }, { visible: 1 });
    conSucursales.cantidad = 40;
    this.addConsultaCatalogos('SUCURSALES', conSucursales, this.lsucursales, this.llenarSucursales, 'pk.csucursal', this.componentehijo, false, 'nombre');

    this.ejecutarConsultaCatalogos();
  }

  public llenarSucursales(plista: any, pListaResp: any, campopk: any, agregaRegistroVacio = true, componentehijo = null): void {
    this.componentehijo.lsucursales = pListaResp;
  }

  public llenarTipoProducto(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
    this.componentehijo.solicitud.ltipoproductototal = pListaResp;
  };

  public postQueryCatalogos(resp) {
    if (resp.FRECUENCIAS) {
      this.solicitud.lfrecuencias = resp.FRECUENCIAS;
    }
  }

  public postQuery(resp: any): void {
    if (resp.WSASISTENTEURL) {
      this.wsUrl = resp.WSASISTENTEURL.texto;
    }
  }

  public grabar(): void {
    if (!validarEmail(this.mcampos.email)) {
      this.mostrarMensajeError("INGRESE UNA DIRECCIÓN CORREO ELECTRONICA VÁLIDA")
      return;
    }
    this.lmantenimiento = [];
    this.lregistros = [];
    this.completarDatos();
    this.actualizar();
    this.rqMantenimiento.cmodulo = 41;
    this.rqMantenimiento.ctransaccion = 6;
    this.rqMantenimiento.esLandpage = true;
    this.rqMantenimiento.primernombre = this.mcampos.primernombre;
    this.rqMantenimiento.apellidopaterno = this.mcampos.apellidopaterno;
    this.rqMantenimiento.identificacion = this.mcampos.identificacion;
    this.rqMantenimiento.email = this.mcampos.email,
      this.rqMantenimiento.celular = this.mcampos.celular;

    super.addMantenimientoPorAlias(this.alias, this.getMantenimiento(2));
    const procesos = this.crearProcesosHijos();
    const mantenimiento = this.actividadComp.crearDtoMantenimiento(procesos, 4);
    super.addMantenimientoPorAlias(this.actividadComp.alias, mantenimiento);
    super.grabar();
  }

  private crearProcesosHijos(): ProcesoHijo[] {
    return [{
      pk: { csolicitudproceso: null, secuencia: null },
      ctipoproceso: 9,
      cestadoproceso: 1,
      cresultado: null,
      fproxseguimiento: null,
      observacion: null,
      cusuarioasesor: null
    }] as any;
  }

  private completarDatos(): void {
    this.registro.esnuevo = true;
    this.registro.actualizar = false;
    this.registro.monto = this.solicitud.registro.monto;
    this.registro.plazo = this.solicitud.registro.plazo;
    this.registro.cproductosim = this.solicitud.registro.cproducto;
    this.registro.ctipoproductosim = this.solicitud.registro.ctipoproducto;
    this.registro.cfrecuencia = this.solicitud.registro.cfrecuecia;
    this.registro.cbasecalculo = this.solicitud.registro.cbasecalculo;
    this.registro.ctabla = this.solicitud.registro.ctabla;
    this.registro.tasa = this.solicitud.registro.tasa;
    this.registro.interesanticipado = this.solicitud.registro.interesanticipado;
    this.registro.csucursal = this.seleccionadoSucursal.pk.csucursal;
    this.registro.cmoneda = this.solicitud.registro.cmoneda;
    this.registro.ctipoproceso = 9;
    this.registro.cusuariopromotor = this.mcampos.promotor;

    this.registro.ccompania = this.appService.dtoServicios.mradicacion.ccompania;

    this.registro.cmodulo = 6;
    this.registro.cproducto = 1;

    delete this.rqMantenimiento.CODMODULOORIGEN;
    delete this.rqMantenimiento.CODTRANSACCIONORIGEN;
    delete this.rqMantenimiento.cmodulo;
    delete this.rqMantenimiento.ctransaccion;
    delete this.rqMantenimiento.essimulacion;
  }

  public mostrarTablaResultado(): void {
    this.showTablaResultado = true;
  }
}