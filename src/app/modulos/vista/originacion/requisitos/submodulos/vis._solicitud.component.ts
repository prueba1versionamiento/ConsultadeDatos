import { AcumulacionComponent } from './acumulacion/componentes/_acumulacion.component';
import { SolicitudDatosComponent } from '../../ingreso/submodulos/solicituddatos/componentes/_solicitudDatos.component';
import { VisCabeceraComponent } from '../componentes/vis.cabecera.component';
import { LovOperacionVistaComponent } from '@cima/modulos/vista/lov/operacion/componentes/lov.operacionVista.component';
import { Component, OnInit, AfterViewInit, Input, ViewChild, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { CondicionGiroComponent } from './condicionesgiro/componentes/_condicionesGiro.component';
import { environment } from 'src/environments/environment';
import { ImpresionDocumentosComponent } from './impresiondocumentos/componentes/_impresiondocumentos.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-solicitud',
  templateUrl: 'vis._solicitud.html',
  standalone: true,
  imports: [SharedModule, LovOperacionVistaComponent, ImpresionDocumentosComponent]
})
export class VisSolicitudComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild(LovOperacionVistaComponent, { static: false })
  private lovOperacionVista: LovOperacionVistaComponent;

  @ViewChild(ImpresionDocumentosComponent, { static: false })
  private impresionDocumentosComponent: ImpresionDocumentosComponent;

  public lmoneda: any = [];
  public listatotal: any[];
  public lcotasacumaux: any = [];
  public ltipocondiciongiro: SelectItem[] = [{ label: '...', value: null }];
  public tienetasapreferencial = false;
  public cuentaacumulacion = false;

  public cproductoProgramado = 0;
  public tieneCertificado = false;
  public mostrarSolicitudConsejoAdmi = false;
  public lproductos: any[] = [];


  @Input()
  condicionGiro: CondicionGiroComponent;

  @Input()
  acumulacion: AcumulacionComponent;

  @Input()
  cabecera: VisCabeceraComponent;
  @Input()
  datos: SolicitudDatosComponent;

  @Output() eventoDigitalizacion = new EventEmitter();

  public escuentaacumulacion = false;
  public desabilita = false;
  public mproducto: any = {};

  public esmayoredad = false;
  public cpersona = null;
  public tipopersona = 'N';
  public tienecertaportacion = false;
  public validarcertificadoAportacion = false;
  public validardebitopago = false;
  public validaroperacion = false;
  public validarcancelacredito = false;
  public vertabla = false;
  public mostrarTabla = false;
  public informacionadicional = false;
  public validarformulario = false;
  public digitalizarDocumentos: boolean = false;

  nombreUsuarioEjecutivoSeleccionado: string;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TvisSolicitud', 'TVISSOLICITUD', true);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init();
  }

  ngAfterViewInit() {
    this.digitalizarDocumentos = environment.TVIS_DIG_DOCUMENTO;
  }
  crearNuevo() {
    super.crearNuevo();
    this.registro.pk = 0;
    this.registro.cmoneda = 'USD';
    this.registro.retieneestadocuenta = false;
    this.registro.manejalibreta = true;
    this.registro.manejahuella = false;
  }

  actualizar() {
    this.validarformulario = false;
    if (this.registro.cproducto === 1) {
      this.cuentaacumulacion = true;
    }
    super.actualizar();
  }

  eliminar() {
    super.eliminar();
  }

  cancelar() {
    this.validarformulario = false;
    super.cancelar();
  }

  public selectRegistro(registro: any) {
    this.validarformulario = true;
    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************

  consultar() {
    // La consulta se hace desde el componente padre.
  }

  public crearDtoConsulta(): Consulta {
    const consulta = super.crearConsulta(this.entityBean, 'N', '', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.cpersona = t.cpersona and i.pk.ccompania = t.ccompania');
    consulta.addSubquery('TperPersonaDetalle', 'identificacion', 'identificacion', 'i.pk.cpersona = t.cpersona and i.pk.ccompania = t.ccompania');
    consulta.addSubquery('TperPersonaDetalle', 'tipodepersona', 'tipodepersona', 'i.pk.cpersona = t.cpersona and i.pk.ccompania = t.ccompania');
    consulta.addSubquery('TgenProducto', 'nombre', 'nproducto', 'i.pk.cmodulo = t.cmodulo and i.pk.cproducto = t.cproducto ');
    consulta.addSubquery('TvisProducto', 'nombre', 'nvisproducto', 'i.pk.cmodulo = t.cmodulo and i.pk.cproducto = t.cproducto and i.pk.ctipoproducto = t.ctipoproducto');
    consulta.addSubquery('TgenSucursal', 'nombre', 'nsucursal', 'i.pk.csucursal = t.csucursalretencion and i.pk.ccompania = t.ccompania ');
    consulta.addSubquery('TgenAgencia', 'nombre', 'nagencia', 'i.pk.cagencia = t.cagenciaretencion and i.pk.csucursal = t.csucursalretencion and i.pk.ccompania = t.ccompania ');
    consulta.addSubquery('TperPersonaDetalle', 'tipodepersona', 'ntipodepersona', 'i.pk.cpersona = t.cpersona and i.pk.ccompania = t.ccompania');
    consulta.addSubquery('TperJuridica', 'cpersonarepresentantelegal', 'creplegal', 'i.pk.cpersona = t.cpersona and i.pk.ccompania = t.ccompania');
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'nejecutivo', 'i.pk.cpersona = (select u.cpersona from TsegUsuarioDetalle u where u.pk.cusuario=t.cusuarioejecutivo and i.pk.ccompania = t.ccompania)');
    consulta.addSubquery('TvisProducto', 'escuentaacumulacion', 'escuentaacumulacion', 'i.pk.cmodulo = t.cmodulo and i.pk.cproducto = t.cproducto and i.pk.ctipoproducto = t.ctipoproducto');
    consulta.addSubquery('TperPersonaDetalle', 'pk.cpersona', 'cpersona', 'i.pk.cpersona = t.cpersona and i.pk.ccompania = t.ccompania');
    consulta.cantidad = 100;
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta(csolicitud: any) {
    //ACTUALIZACION REQUERIMIENTO 21736
    if (this.tran == 402 && this.mod == 5) {
      this.impresionDocumentosComponent.fijarFiltrosConsulta(csolicitud);
    }
    this.mfiltros.pk = csolicitud;
  }

  validaFiltrosConsulta(): boolean {
    this.cpersona = this.registro.cpersona;
    return super.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    super.postQueryEntityBean(resp);
    if (this.registro !== undefined && this.registro.cpersona !== undefined) {
      this.mcampos.cpersona = this.registro.cpersona;
      this.cpersona = this.registro.cpersona;
      this.mcampos.nombre = this.registro.mdatos.npersona;
      this.nombreUsuarioEjecutivoSeleccionado = this.registro.mdatos.nejecutivo;
      this.emitirDigitalizacion();
    }
    //ACTUALIZACION REQUERIMIENTO 21736
    if (this.tran == 402 && this.mod == 5) {
      this.impresionDocumentosComponent.postQuery(resp);

      if (!this.estaVacio(resp.CERTIFICADO)) {
        this.tieneCertificado = (resp.CERTIFICADO.length > 0) ? true : false;
        this.impresionDocumentosComponent.tieneCertificado = this.tieneCertificado;
      }

      this.lproductos = resp.PRODUCTOS;
      const { cmodulo, cproducto, ctipoproducto, deseasersocio } = this.registro;
      this.mproducto = this.lproductos.find(o => o.pk.cmodulo == cmodulo && o.pk.cproducto == cproducto && o.pk.ctipoproducto == ctipoproducto) || {};
      this.mostrarSolicitudConsejoAdmi = !!deseasersocio || !!this.mproducto.escertaportacion;
      this.impresionDocumentosComponent.mostrarSolicitudConsejoAdmi = this.mostrarSolicitudConsejoAdmi;
    }
  }

  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    if (this.registro.esnuevo) {
      this.registro.cpersona = this.mcampos.cpersona;
    }
    this.actualizar();
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();
    // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
    super.grabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);
  }

  public postCommit(resp: any) {
    super.postCommitEntityBean(resp);
  }

  manejaRetieneEstadoCuenta(event: any) {
    if (!event.value) {
      this.registro.cagenciaretencion = null;
      this.registro.csucursalretencion = null;
    }
  }

  manejaQuiereSersocio(event: any) {
    if (!event.checked) {
      if (!this.esmayoredad || this.tipopersona !== 'N' || this.tienecertaportacion || !this.registro.deseasersocio) {
        if (!this.estaVacio(this.registro.montodepositoinicial) && !this.estaVacio(this.mcampos.montocertificadoaportacion)) {
          this.registro.montodepositoinicial = this.registro.montodepositoinicial - this.mcampos.montocertificadoaportacion;
        }
      }
    } else {
      if ((!this.estaVacio(this.esmayoredad) && this.esmayoredad || this.tipopersona !== 'N') && !this.tienecertaportacion && this.registro.deseasersocio) {
        if (!this.estaVacio(this.registro.montodepositoinicial) && !this.estaVacio(this.mcampos.montocertificadoaportacion)) {
          this.registro.montodepositoinicial = this.registro.montodepositoinicial + this.mcampos.montocertificadoaportacion;
        }
      }
    }
  }

  private debitoAutomatico(event: any): boolean {
    if (!event.checked) {
      if (!this.acumulacion.validarcancelacredito) {
        this.acumulacion.registro.coperaciondebitoopagao = null;
      }
      this.acumulacion.validaroperacion = false;
      return this.acumulacion.validardebitopago = false;
    } else {
      return this.acumulacion.validardebitopago = true;
    }
  }

  private cancelacionCredito(event: any): boolean {
    if (!event.checked) {
      if (!this.acumulacion.validardebitopago) {
        this.acumulacion.registro.coperaciondebitoopagao = null;
      }
      this.acumulacion.validaroperacion = false;
      return this.acumulacion.validarcancelacredito = false;
    } else {
      this.acumulacion.registro.renovable = false;
      return this.acumulacion.validarcancelacredito = true;
    }
  }

  private manejarRenovable(event: any) {
    if (event.checked) {
      this.acumulacion.validaroperacion = false;
      this.acumulacion.registro.cancelacionencuenta = false;
      this.acumulacion.validarcancelacredito = false;
      if (!this.acumulacion.validardebitopago && !this.acumulacion.validarcancelacredito) {
        this.acumulacion.registro.coperaciondebitoopagao = null;
      }
    }
  }

  /**Muestra lov de operaciones de cartera. */
  mostrarLovOperacionVista(): void {
    if (this.mcampos.cpersona === undefined) {
      this.mostrarMensajeInfo('SELECCIONE UN CLIENTE');
      return;
    }
    this.lovOperacionVista.rqConsulta.permitedebitoscreditos = '1';
    this.lovOperacionVista.mfiltrosesp.cestatus = 'in (\'ACT\',\'INA\')';
    this.lovOperacionVista.mfiltros.cpersona = this.mcampos.cpersona;

    if (!this.lovOperacionVista.consulto) {
      this.lovOperacionVista.consultar();
    }
    this.lovOperacionVista.showDialog();

  }

  /**Retorno de lov de operacion a la vista. */
  fijarLovOperacionSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mcampos.coperacion = reg.registro.coperacion;
      this.acumulacion.registro.coperaciondebitoopagao = reg.registro.coperacion;
    }
  }
  public mostrarAcumulacionCuotas() {
    this.mostrarTabla = true;
    this.lcotasacumaux = this.cabecera.listaacumulacion;
    this.sumaTotal(this.lcotasacumaux);
    var sum = this.sumaTotales(this.lcotasacumaux, this.lcotasacumaux.valorpactado);
  }

  public sumaTotal(lcotasacum: any) {
    var sumavalorpac: number = 0;
    var sumainteres: number = 0;
    for (const i in lcotasacum) {
      if (lcotasacum.hasOwnProperty(i)) {
        const reg: any = lcotasacum[i];
        sumavalorpac += reg.valorpactado;
        sumainteres += reg.interes;
      }
    }
    this.registro.mdatos.sumavalorpac = sumavalorpac;
    this.registro.mdatos.motoparainteres = sumainteres;
  }

  emitirDigitalizacion() {
    //Consideraciones si es un producto de ahorro progamado no debe pedirle los documentos como requeridos
    //aunque haya habilitado la digitalización de documentos
    if (this.registro.mdatos.escuentaacumulacion) {
      this.eventoDigitalizacion.emit(false);
      return;
    }

    this.eventoDigitalizacion.emit(this.registro.firmadigital);
  }

  verficarDatos() {
    if (this.cproductoProgramado === this.registro.cproducto) {
      this.cabecera.mostrarTabPerfil = true;
      this.cabecera.mostrarTabBeneficiario = true;
      this.cabecera.mostrarTabOrigenFondos = true;
    } else {
      this.cabecera.mostrarTabPerfil = false;
      this.cabecera.mostrarTabBeneficiario = false;
      this.cabecera.mostrarTabOrigenFondos = this.cabecera.tipopersonasolicitud !== 'J';
    }
  }
}
