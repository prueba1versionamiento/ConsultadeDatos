import { Component, OnInit, AfterViewInit, ViewChild, Output, EventEmitter, SimpleChanges } from '@angular/core';
import { Router } from '@angular/router';
import { EnrolaHuellaComponent } from '@cima/modulos/biometria/huella/util/enrolahuella/componentes/enrolaHuella.component';
import { HuellaPersonaDto } from '@cima/modulos/biometria/huella/util/validadorhuella/componentes/huellaPersona.dto';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { environment } from 'src/environments/environment';
import { LovPersonasComponent } from '../../../../../../personas/lov/personas/componentes/lov.personas.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { EnrolaHuellaModule } from '@cima/modulos/biometria/huella/util/enrolahuella/enrolaHuella.module';

const CTIPOINSTRUCCIONINDISTINTA = 3;
const CTIPOINSTRUCCIONCONJUNTA = 2;
@Component({
  selector: 'app-firmantes',
  templateUrl: '_firmantes.html',
  standalone: true,
  imports: [SharedModule, LovPersonasComponent, EnrolaHuellaModule]
})
export class FirmantesComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild(LovPersonasComponent, { static: false })
  private lovPersonas: LovPersonasComponent;

  @ViewChild(EnrolaHuellaComponent, { static: true })
  public enrolaHuella: EnrolaHuellaComponent;

  public ltipofirma: SelectItem[] = [{ label: '...', value: null }];

  public numRegistros: number;

  private titularesnatural = true;

  public cpersonareplegal: any;

  public tipopersona = 'N';

  public esmayoredad = false;

  private _lregistrosaux: any[];

  private ctipoinstruccion: number = null;

  @Output() lregistroauxevent = new EventEmitter<any>();

  @Output() agregarFirma = new EventEmitter<any>();


  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TvisSolicitudFirmantes', 'FIRMANTES', false, true);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init();

    this.enrolaHuella.onHuellaValidadaListener.subscribe(event => {

    });
  }

  crearFirmaTitular(reg: any) {
    this.lregistros = [];
    this.mcampos.tp = reg.registro.tp;
    this.mcampos.cpersonatitular = reg.registro.cpersona;
    if (reg.registro.tp !== 'N') {
      this.titularesnatural = false;
      this.crearFirmanteRepresentanteLegal(reg.registro.cpersona);
    } else {
      this.crearNuevo();
      this.registro.ctipofirma = 'F';
      this.registro.cpersona = reg.registro.cpersona;
      this.registro.mdatos.npersona = reg.registro.nombre;
      this.registro.mdatos.identificacion = reg.registro.identificacion;
      this.esmayoredad = reg.registro.esmayordeedad;
      this.actualizar();
    }
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.ordenpresentacion = 1;
    for (const i in this.lregistros) {
      if (this.lregistros.hasOwnProperty(i)) {
        const reg = this.lregistros[i];
        this.registro.ordenpresentacion = reg.ordenpresentacion + 1;
      }
    }
    this.registro.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
  }

  actualizar() {
    this.verificarTipoRelacion(this.registro)
    super.actualizar();
    this.fijarTipoFirma();
    this.enviaAccionTratamientoDatos();
    this.agregarFirma.emit({ reg: this.registro, eliminar: false });
  }

  eliminar() {
    super.eliminar();
    this.enviaAccionTratamientoDatos();
    this.agregarFirma.emit({ reg: this.registro, eliminar: true });
  }

  cancelar() {
    super.cancelar();
  }

  public selectRegistro(registro: any) {
    super.selectRegistro(registro);
  }

  // Inicia CONSULTA *********************

  consultar() {
    // La consulta se hace desde el componente padre.
  }

  public crearDtoConsulta(): Consulta {
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.ordenpresentacion', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.cpersona = t.cpersona and i.pk.ccompania = t.ccompania');
    consulta.addSubquery('TperPersonaDetalle', 'identificacion', 'identificacion', 'i.pk.cpersona = t.cpersona and i.pk.ccompania = t.ccompania');


    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta(csolicitud: any) {
    this.mfiltros.pk_csolicitud = csolicitud;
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

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
  }

  /**Muestra lov de personas */
  public mostrarLovFirmante(): void {
    this.lovPersonas.mfiltros.tipodepersona = 'N';
    this.lovPersonas.showDialog();
  }

  /**Retorno de lov de personas. */
  public fijarLovFirmanteSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cpersona = reg.registro.cpersona;
      this.registro.mdatos.npersona = reg.registro.nombre;
      this.registro.mdatos.identificacion = reg.registro.identificacion;
    }
  }

  fijarTipoFirma(): void {
    if (this.registro === undefined || this.registro.ctipofirma === undefined) {
      return;
    }
    for (const i in this.ltipofirma) {
      if (this.ltipofirma.hasOwnProperty(i)) {
        const reg: SelectItem = this.ltipofirma[i];
        if (reg.value === this.registro.ctipofirma) {
          this.registro.mdatos.ntipofirma = reg.label;
        }
      }
    }
  }


  public validarFirmates(cpersona: number, ctipoinstruccion: number): boolean {
    if (this.titularesnatural) {
      return this.validarFirmanteNatural(cpersona, ctipoinstruccion);
    } else {
      return this.validarFirmanteJuridico(ctipoinstruccion);
    }
  }

  private validarFirmanteNatural(cpersona: number, ctipoinstruccion: number): boolean {
    // 1.- si ctipoinstruccion === 1 solo tiene estar como firmante el titular de la cuenta el SOLO cpersona tiene que estar como firmante  (1 solo registro en lregistros)
    // 2.- si (ctipoinstruccion === 2 || ctipoinstruccion === 3 ) validar este el cpersona como firmante y al menos lregistros tenga 2 elementos
    this.numRegistros = 0;
    if (ctipoinstruccion === 1) {
      let titularFirmante = this.validarTitularFirmante(cpersona);

      if (this.lregistros.length === 1 && titularFirmante) {
        return true;
      }
      super.mostrarMensajeError('SI LA CONDICIÓN DE FIRMA INDIVIDUAL ÚNICAMENTE EL TITULAR DE CUENTA PUEDE SER FIRMANTE');
      return false;
    }

    if (ctipoinstruccion === 2 || ctipoinstruccion === 3) {
      // aqui la validacion si (ctipoinstruccion === 2 || ctipoinstruccion === 3 ) validar este el cpersona como firmante y al menos lregistros tenga 2 elementos

      let titularFirmante = this.validarTitularFirmante(cpersona);

      if (this.lregistros.length >= 2 && titularFirmante) {
        // Valida si hay firmantes repetidos
        let firmasfirmante = this.validarFirmasConjuntas();
        if (firmasfirmante) {
          super.mostrarMensajeError('EXISTEN FIRMANTES REPETIDOS');
          return false;
        }

        return true;
      }
      super.mostrarMensajeError('SI LA CONDICIÓN DE FIRMA CONJUNTA O INDISTINTA EL TITULAR DE CUENTA Y UN ALTERNO PUEDE SER FIRMANTE');
      return false;
    }
    return true;
  }

  private validarFirmanteJuridico(ctipoinstruccion: number): boolean {
    this.numRegistros = 0;
    if (this.estaVacio(this.cpersonareplegal)) {
      super.mostrarMensajeError('EL REPRESENTANTE LEGAL DE LA EMPRESA TIENE QUE SER FIRMANTE');
      return false;
    }
    if (ctipoinstruccion === 1) {
      let titularFirmante = this.validarTitularFirmante(this.cpersonareplegal);

      if (this.lregistros.length === 1 && titularFirmante) {
        return true;
      }
      super.mostrarMensajeError('SI LA CONDICIÓN DE FIRMA INDIVIDUAL ÚNICAMENTE EL REPRESENTANTE LEGAL DE LA EMPRESA PUEDE SER FIRMANTE');
      return false;
    }


    // 2 firmas conjuntas
    if (ctipoinstruccion === 2 || ctipoinstruccion === 3) {
      // aqui la validacion si (ctipoinstruccion === 2 || ctipoinstruccion === 3 ) validar este el cpersona como firmante y al menos lregistros tenga 2 elementos
      let titularFirmante = this.validarTitularFirmante(this.cpersonareplegal);

      if (this.lregistros.length >= 2 && titularFirmante) {
        // Valida si hay firmantes repetidos
        let firmasfirmante = this.validarFirmasConjuntas();
        if (firmasfirmante) {
          super.mostrarMensajeError('EXISTEN FIRMANTES REPETIDOS');
          return false;
        }
        return true;
      }
      super.mostrarMensajeError('SI LA CONDICIÓN DE FIRMA CONJUNTA O INDISTINTA EL REPRESENTANTE LEGAL DE LA EMPRESA Y UN ALETERNO PUEDE SER FIRMANTE');
      return false;
    }
    return true;
  }

  // Recorre la lista de registros y compara el cpersona con los demas registros
  validarTitularFirmante(cpersona: number) {
    let titularFirmante = false;
    for (const i in this.lregistros) {
      if (this.lregistros.hasOwnProperty(i)) {
        const reg = this.lregistros[i];
        if (cpersona === reg.cpersona) {
          titularFirmante = true;
        }
      }
    }
    return titularFirmante;
  }

  // Verifica si hay firmantes repetidos en la lista de registros dado el codigo de persona
  validarFirmasConjuntas(): boolean {
    let contartitular = false;
    for (const i in this.lregistros) {
      if (this.lregistros.hasOwnProperty(i)) {
        const reg = this.lregistros[i];
        let firmantesduplicados = this.validaFirmasDuplicados(reg.cpersona)
        if (firmantesduplicados > 1) {
          contartitular = true;
          break;
        }
      }
    }
    return contartitular;
  }
  // Verifica si hay firmantes repetidos en la lista de registros dado el codigo de persona
  validaFirmasDuplicados(cpersona: number) {
    let contartitular = 0;
    for (const i in this.lregistros) {
      if (this.lregistros.hasOwnProperty(i)) {
        const reg = this.lregistros[i];
        if (cpersona === reg.cpersona) {
          contartitular += 1;
        }
      }
    }
    return contartitular;
  }


  public crearFirmanteRepresentanteLegal(cpersonaempresa: number) {
    super.limpiarMensajes();
    this.registro.cpersona = null;
    const rqConsulta: any = new Object();
    rqConsulta.grabarlog = '0';
    rqConsulta.CODIGOCONSULTA = 'REPRESENTANTELEGAL';
    rqConsulta.cpersonaempresa = cpersonaempresa;

    this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
      .subscribe(
        resp => {
          this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
          if (resp.cod !== 'OK') {
            return;
          }
          // manejar respuesta.
          if (!this.estaVacio(resp.cpersonareplegal)) {
            this.crearNuevo();
            this.registro.ctipofirma = 'F';
            this.registro.cpersona = resp.cpersonareplegal;
            this.registro.mdatos.npersona = resp.nombrereplegal;
            this.cpersonareplegal = resp.cpersonareplegal;
            this.actualizar();
          }
        },
        error => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
        });
  }

  registrarHuellaFirmantes() {
    this.enrolaHuella.lpersonas = [];
    this.lregistros.forEach((item, index) => {
      let huelladto = new HuellaPersonaDto();
      huelladto.cpersona = item.cpersona;
      huelladto.identificacion = item.mdatos.identificacion;
      huelladto.nombre = item.mdatos.npersona;
      // huelladto.crelacionfirma = item.relacion;
      huelladto.titulo = `Firmante: ${index + 1}`;

      this.enrolaHuella.lpersonas.push(huelladto);
    });

    this.enrolaHuella.enrolarHuellaDigital();
  }

  /**
 * Retorna la lista de registros.
 */
  get lregistrosaux() {
    return this._lregistrosaux;
  }

  /**
 * Actualiza la lista de registros y emite un evento para informar al componente padre del cambio.
 */
  set lregistrosaux(value: any[]) {
    this._lregistrosaux = value;
    this.lregistroauxevent.emit({ registros: this._lregistrosaux, listaFirmantes: this.lregistros });
  }

  /**
   * 
   * @param accion 
   */
  enviaAccionTratamientoDatos() {
    this.lregistrosaux = this.registro;
  }

  /**
   * Actualiza el campo crealcion en base al campo ctipoinstruccion de la solicitud
   * @param accion 
   */

  actualizarCampoRelacion(ctipoinstruccion: number) {
    this.ctipoinstruccion = ctipoinstruccion;
    this.lregistros.forEach(registro => {
      this.selectRegistro(registro);
      this.actualizar();
    });
  }

  verificarTipoRelacion(registro: any) {
    //la persona titular no debe tener esa validacion 
    if (this.tipopersona === 'N' && this.estaVacio(this.mcampos.cpersonatitular)) {
      return;
    }

    if (this.tipopersona !== 'N' && this.estaVacio(this.cpersonareplegal)) {
      return;
    }

    if (this.tipopersona === 'N' && registro.cpersona === this.mcampos.cpersonatitular) {
      return;
    }

    if (this.tipopersona !== 'N' && registro.cpersona === this.cpersonareplegal) {
      return;
    }

    if (this.ctipoinstruccion === CTIPOINSTRUCCIONINDISTINTA) {
      registro.relacion = 'O';
    } else if (this.ctipoinstruccion === CTIPOINSTRUCCIONCONJUNTA) {
      registro.relacion = 'Y';
    } else {
      registro.relacion = null;
    }
  }
}
