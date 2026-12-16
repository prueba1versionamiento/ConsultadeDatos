import { Component, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovPersonasComponent } from '../../../personas/lov/personas/componentes/lov.personas.component';
import { ConfirmationService } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-usuario-rol',
  templateUrl: '_usuarioRol.html',
  standalone: true,
  imports: [SharedModule]
})
export class UsuarioRolComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('calendarfhasta', { static: false }) calendarfhasta: ElementRef
  @ViewChild(LovPersonasComponent, { static: false })
  private lovPersonas: LovPersonasComponent;

  calendarioDeshabilitado: boolean = true;
  public lperfiles: SelectItem[] = [{ label: '...', value: null }];
  public lVigenciaRol: SelectItem[] = [{ label: '...', value: null }];

  public lperfilesall: any = null;
  minimumDate = new Date();
  public vigenciaRolSeleccionado = '';
  mostrarModalTicket: boolean = false;

  constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService) {
    super(router, appService, 'TsegUsuarioRol', 'PERFILUSUARIO', false);
  }

  ngOnInit() {
    this.componentehijo = this;
    this.llenarVigenciaRoles()
    super.init();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    if (!this.estaVacio(this.mfiltrosigual.pk_cusuario)) {
      this.registro.pk.cusuario = this.mfiltrosigual.pk_cusuario;
    }
  }

  llenarVigenciaRoles() {
    this.lVigenciaRol.push({ label: 'Indefinido', value: 'INDEFINIDO' });
    this.lVigenciaRol.push({ label: 'Temporal', value: 'TEMPORAL' });
  }

  actualizar() {
    if (this.registro.esnuevo && this.estaVacio(this.registro.ticketingreso.trim())) {
      this.mostrarMensajeError('NÚMERO DE TICKET REQUERIDO');
      return;
    }
    if (!this.registro.esnuevo && this.registro.ticketeliminacion != null && this.estaVacio(this.registro.ticketeliminacion.trim())) {
      this.mostrarMensajeError('NÚMERO DE TICKET REQUERIDO');
      return;
    }

    if (this.registro.esnuevo) {
      this.registro.ticketingreso = (this.registro.ticketingreso ?? '').trim();
    } else {
      this.registro.ticketeliminacion = (this.registro.ticketeliminacion ?? '').trim();
      this.asignaFechaEliminacionPerfil();
    }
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

  capturaVigencia(event: any) {
    this.vigenciaRolSeleccionado = event.value;
    if (this.vigenciaRolSeleccionado === 'TEMPORAL') {
      this.calendarioDeshabilitado = false;
    } else {
      this.calendarioDeshabilitado = true;
      this.registro.fcaducidad = null;
    }
  }

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.crol', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
    consulta.setCantidad(300);
    consulta.addSubquery('TsegRol', 'nombre', 'nrol', 'i.pk.crol = t.pk.crol and i.pk.ccompania = t.pk.ccompania');
    consulta.addSubquery('TgenCanales', 'nombre', 'ncanal', 'i.pk=(select r.ccanal from TsegRol r where r.pk.crol = t.pk.crol)');
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
    this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
  }

  validaFiltrosConsulta(): boolean {
    if (this.mfiltrosigual.pk_cusuario === undefined) {
      this.mostrarMensajeError('USUARIO REQUERIDO');
      return false;
    }
    return true;
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    let validaCaducados = false;
    super.postQueryEntityBean(resp);
    /** Se valida el contenido de los perfiles para validar 
     * los no vigentes y pasarlos a eliminación
     */
    if ('PERFILUSUARIO' in resp) {
      for (let perfilesValue of resp.PERFILUSUARIO) {
        if (perfilesValue.fcaducidad !== null && perfilesValue.fcaducidad !== undefined) {
          let milscFcaducidad: number = parseInt(perfilesValue.fcaducidad);
          let dateFCaducidad = new Date(milscFcaducidad);
          let intFCaducidad = this.fechaToInteger(dateFCaducidad);
          if (intFCaducidad < this.fechaactualinteger) {
            this.registroSeleccionado = perfilesValue;
            this.eliminar();
            validaCaducados = true;
          }
        }
      }
    }
    this.ejecutaMensajeCaducados(validaCaducados);
  }
  // Fin CONSULTA *********************

  /**SE EMITE EL MENSAJE SIEMPRE Y CUANDO EXISTAN ROLES CADUCADOS */
  public ejecutaMensajeCaducados(validaCaducados: boolean) {
    if (validaCaducados === true) {
      this.mostrarMensajeWarn('MENSAJE GRAVE: EL USUARIO SELECCIONADO TIENE PERFILES CADUCADOS, POR FAVOR GRABE ANTES DE REALIZAR CAMBIOS Y VUELVA A CONSULTAR');
    }
  }


  // Inicia MANTENIMIENTO *********************
  grabar(): void {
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

  /**Muestra lov de personas */
  mostrarLovPersona(): void {
    this.lovPersonas.showDialog();
  }

  /**Retorno de lov de personas. */
  fijarLovPersonaSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.mfiltros.cpersona = reg.registro.cpersona;
      this.mcampos.npersona = reg.registro.nombre;
      this.consultar();
    }
  }

  eliminarRegistro(reg: any) {
    this.confirmationService.confirm({
      message: 'Está seguro que desea eliminar?',
      header: 'Confirmación',
      accept: () => {
        this.selectRegistro(reg);
        this.mostrarDialogoGenerico = false
        this.mostrarModalTicket = true;
      },
      reject: () => {
      }
    });
  }

  confirmarTicketEliminacion() {
    this.actualizar();
    this.mostrarModalTicket = false;
  }

  private asignaFechaEliminacionPerfil() {
    const fechaActual = new Date();
    let feliminacion = fechaActual.setDate(this.fechaactual.getDate() - 1);
    this.registro.fcaducidad = feliminacion;
  }
}
