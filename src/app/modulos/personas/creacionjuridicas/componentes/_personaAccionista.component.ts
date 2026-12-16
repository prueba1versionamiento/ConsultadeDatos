import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovPersonasComponent } from '../../lov/personas/componentes/lov.personas.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
  selector: 'app-persona-accionista',
  templateUrl: '_personaAccionista.html',
  standalone: true,
  imports: [SharedModule, LovPersonasComponent]
})
export class PersonaAccionistaComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild(LovPersonasComponent, { static: true })
  private lovPersonaAccionista: LovPersonasComponent;

  public ltipoidentificacion: SelectItem[] = [{ label: '...', value: null }];

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TperJuridicaAccionistas', 'ACCIONISTAS', false);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.optlock = 0;
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    this.registro.tipoidentificaccatalogo = 7;
  }

  actualizar() {
    if (this.calcularPorcentaje()) {
      super.actualizar();
    }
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

  public crearDtoConsulta(): Consulta {
    this.fijarFiltrosConsulta();
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TperPersonaDetalle', 'identificacion', 'identificacion', 'i.pk.cpersona = t.cpersonaaccionista and i.pk.ccompania = t.pk.ccompania');
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersonaaccionista', 'i.pk.cpersona = t.cpersonaaccionista and i.pk.ccompania = t.pk.ccompania');
    consulta.addSubquery('TperPersonaDetalle', 'celular', 'ncelular', 'i.pk.cpersona = t.cpersonaaccionista and i.pk.ccompania = t.pk.ccompania');
    consulta.addSubquery('TperNatural', 'cnacionalidad', 'cnacionalidad', 'i.pk.cpersona = t.cpersonaaccionista and i.pk.ccompania = t.pk.ccompania')
    consulta.addSubqueryPorSentencia('select p.nombre from TgenNacionalidad p where p.pk = (select o.cnacionalidad from TperNatural o where o.pk.cpersona = t.cpersonaaccionista and o.pk.ccompania = t.pk.ccompania)', 'nacionalidad');
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta() {
    this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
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

  validaNumero(numValue) {
    var value = parseFloat(numValue);
    if (!numValue.toString().match(/^[-]?\d*\.?\d*$/))
      return false;
    else if (numValue < 0) {
      return false;
    }
    return true;
  }

  onSelectArchivoAccionistas(event, fileUpload) {
    const file = event.files[0];
    const reader = new FileReader();
    var lregistros_ = [];
    let mensaje = null;
    reader.onload = (e) => {
      var content = reader.result.toString().replace('\r', '');
      var lines = content.trim().split('\n');
      for (var line = 0; line < lines.length; line++) {
        mensaje = null;
        let text = lines[line];
        let linea = text.split(',');
        let compania_ = this.appService.dtoServicios.mradicacion.ccompania;
        let tipoIdentificacion = "";
        let identificacion = "";
        let apellidopaterno = "";
        let apellidomaterno = "";
        let primernombre = "";
        let segundonombre = "";

        try {
          tipoIdentificacion = linea[0].trim();
          tipoIdentificacion = tipoIdentificacion.replace(" ", "");
        } catch (error) {
          mensaje = "la linea (" + (line + 1) + ") no tiene tipo de identificación"
        }
        try {
          identificacion = linea[1].trim();
          if (!this.estaVacio(identificacion)) {
            if (identificacion.length > 13) {
              mensaje = "la linea (" + (line + 1) + ") identificación supera los 13 dígitos";
            } else {
              if (!this.validaNumero(identificacion)) {
                mensaje = "la linea (" + (line + 1) + ") identificación debe ser numérico"
              }
            }
          } else {
            mensaje = "la linea (" + (line + 1) + ") identificación es obligatorio"
          }
        } catch (error) {
          mensaje = "la linea (" + (line + 1) + ") no tiene identificación"
        }
        try {
          apellidopaterno = linea[2].trim();
          if (this.estaVacio(apellidopaterno)) {
            mensaje = "la linea (" + (line + 1) + ") Apellido Paterno es obligatorio"
          }
        } catch (error) {
          mensaje = "la linea (" + (line + 1) + ") no tiene apellido"
        }
        try {
          apellidomaterno = linea[3].trim();
        } catch (error) { }
        try {
          primernombre = linea[4].trim();
          if (this.estaVacio(primernombre)) {
            mensaje = "la linea (" + (line + 1) + ") Primer nombre es obligatorio"
          }
        } catch (error) {
          mensaje = "la linea (" + (line + 1) + ") no tiene primer nombre"
        }
        try {
          segundonombre = linea[5].trim();
        } catch (error) { }


        if (!(tipoIdentificacion == 'C' || tipoIdentificacion == 'E' || tipoIdentificacion == 'F')) {
          mensaje = "El tipo de identificación de la fila (" + (line + 1) + ") no es válido, ingrese C=Cédula,  E=Pasaporte ó  F=Refugiado";
        }

        if (linea.length == 5) {
          mensaje = "la linea (" + (line + 1) + ") está incompleta"
        }

        this.lregistros.forEach(function (element) {
          if (element["identificacion"] === identificacion) {
            mensaje = "El accionista " + identificacion + " ya se ecuentra en la lista actual"
          }
        });

        lregistros_.forEach(function (element) {
          if (element["identificacion"] === identificacion) {
            mensaje = "El accionista " + identificacion + " está duplicado en el archivo"
          }
        });

        if (mensaje === null) {
          lregistros_.push({ "mdatos": { "pk": {} }, "actualizar": false, "idreg": 0, "esnuevo": true, "pk": { "ccompania": compania_ }, "optlock": 0, "tipoidentificaccatalogo": 7, "tipoidentificacdetalle": tipoIdentificacion, "identificacion": identificacion, "apellidopaterno": apellidopaterno, "apellidomaterno": apellidomaterno, "primernombre": primernombre, "segundonombre": segundonombre });
        } else {
          this.limpiarMensajes();
          this.mostrarMensajeError("Error en carga de archivo: " + mensaje);
          break;
        }
      }

      if (mensaje === null) {
        for (var i = 0; i < lregistros_.length; i++) {
          this.lregistros.push(lregistros_[i]);
        }
      }
      fileUpload.clear();
    }
    reader.readAsText(file, 'ISO-8859-1');
  }


  mostrarLovPersonas(): void {
    this.lovPersonaAccionista.mfiltros.tipodepersona = 'N';
    this.lovPersonaAccionista.rqConsulta.informacionadicional = true;
    this.lovPersonaAccionista.showDialog();
  }

  fijarLovPersonasSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.pk.ccompania = reg.registro.ccompania;
      this.registro.cpersonaaccionista = reg.registro.cpersona;
      this.registro.mdatos.npersonaaccionista = reg.registro.nombre;
      this.registro.mdatos.identificacion = reg.registro.identificacion;
      this.registro.mdatos.nacionalidad = reg.registro.nacionalidad;
      this.registro.mdatos.ncelular = reg.registro.celular;
      this.registro.mdatos.cnacionalidad = reg.registro.cnacionalidad;
    }
  }

  public calcularPorcentaje(): boolean {
    let valido = false;
    if (this.estaVacio(this.registro.porcentajeparticipacion)) {
      this.mostrarMensajeError('PORCENTAJE DE CONDONACIÓN REQUERIDO');
      return valido;
    }
    if (this.registro.porcentajeparticipacion > 100) {
      this.mostrarMensajeError('PORCENTAJE TIENE QUE SER MENOR O IGUAL A 100');
      return valido;
    }
    if (this.registro.porcentajeparticipacion < 0.01) {
      this.mostrarMensajeError('PORCENTAJE TIENE QUE SER MAYOR O IGUAL A 0.01');
      return valido;
    }
    return true;

  }
}
